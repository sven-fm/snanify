import { SHARE } from "@/content/app/share";
import type { Lang } from "@/lib/locales";
import { nthMorning } from "@/lib/mornings";
import { ordinal } from "@/lib/ordinal";

/* The line that travels with the Patra: the morning, the count, one
   invitation and the app's smart link. The share link host is www: iOS
   Universal Links do not follow redirects. The phone's share sheet is
   apps/mobile/src/share/share.ts. */

const HOST = "https://www.snanify.com";

/**
 * The link's `r`: the first eight hex characters of the sharer's own device
 * id, so a click and an install can be counted back to the phone that sent it.
 */
export function refFor(deviceId: string): string {
  return deviceId.replace(/[^0-9a-f]/gi, "").slice(0, 8).toLowerCase();
}

/** The app's smart link in the edition, carrying the sharer's ref. */
export function appLink(lang: Lang, ref: string): string {
  return `${HOST}${lang === "hi" ? "/hi" : ""}/a?r=${ref}`;
}

/** What the entry adds to the line: its tithi or occasion, and which morning it is. */
export type ShareDay = { day?: string | null; morning?: number };

/**
 * "I sat with the Ganga from home this morning, on Ekadashi, and made my
 * sankalp. My 7th morning. Sit with your own river tomorrow. The app is free:
 * https://..." The count joins from the second morning, as the seal does.
 */
export function shareLine(river: string, lang: Lang, ref: string, of: ShareDay = {}): string {
  const c = SHARE[lang];
  const first = (of.day ? c.lineDay.replace("{day}", of.day) : c.line).replace("{river}", river);
  const count = of.morning && of.morning > 1 ? [c.morning.replace("{nth}", lang === "hi" ? nthMorning(of.morning, "hi") : ordinal(of.morning, "en"))] : [];
  return [first, ...count, c.invite.replace("{link}", appLink(lang, ref))].join(" ");
}
