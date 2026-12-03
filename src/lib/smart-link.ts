import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { linkClicks } from "@/db/app-schema";
import { SITE_ORIGIN, localePath, type Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The smart link, https://www.snanify.com/a: one address for a shared message.
   A phone with a store listing goes to the store, everything else to the
   landing. The click is counted by platform, country and ref.

   `db` is injected so the route passes the real one and tests pass PGlite.
   --------------------------------------------------------------------------- */

export type Platform = "ios" | "android" | "desktop";

export function platformOf(userAgent: string | null): Platform {
  if (!userAgent) return "desktop";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "ios";
  if (/Android/i.test(userAgent)) return "android";
  return "desktop";
}

/* "bot" counts as a word, or as the end of a crawler's versioned name
   ("AhrefsBot/7.0"), never inside a phone's model ("CUBOT X30"). */
const PREVIEW_BOT =
  /WhatsApp|facebookexternalhit|Facebot|Twitterbot|Slackbot|TelegramBot|LinkedInBot|Discordbot|Googlebot|bingbot|Applebot|\bbot\b|bot\/|crawler|spider|preview/i;

/** A link previewer or crawler: it follows the link but is not a person opening it. */
export function isPreviewBot(userAgent: string | null): boolean {
  return !!userAgent && PREVIEW_BOT.test(userAgent);
}

/** The ref a share carries: lowercase letters, digits and hyphens, at most 32. */
export function cleanRef(value: string | null): string | null {
  if (!value) return null;
  const ref = value.toLowerCase().slice(0, 32);
  return /^[a-z0-9-]+$/.test(ref) ? ref : null;
}

export function smartTarget(
  platform: Platform,
  env: { APP_STORE_URL?: string; PLAY_STORE_URL?: string; [key: string]: string | undefined },
  lang: Lang,
  ref: string | null = null,
): string {
  if (platform === "ios" && env.APP_STORE_URL) return env.APP_STORE_URL;
  if (platform === "android" && env.PLAY_STORE_URL) {
    const referrer = `utm_source=whatsapp&utm_campaign=${ref ?? "share"}`;
    const join = env.PLAY_STORE_URL.includes("?") ? "&" : "?";
    return `${env.PLAY_STORE_URL}${join}referrer=${encodeURIComponent(referrer)}`;
  }
  return `${SITE_ORIGIN}${localePath(lang, "/")}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDb = PgDatabase<PgQueryResultHKT, any>;

export async function recordClick(
  db: AnyDb,
  click: { ref: string | null; platform: Platform; country: string | null },
): Promise<void> {
  await db.insert(linkClicks).values(click);
}
