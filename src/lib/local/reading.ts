import type { GhatId } from "@/content/muhurat";
import type { AppRivers, AppWater } from "@/lib/app-rivers";
import { istDate, seasonalNormal } from "@/lib/riverdata";

/* Which reading a surface shows for a water: the live feed, the last kept
   one dated, or the week's usual flow. The phone fetches the feed
   (apps/mobile/src/rivers/feed.ts); the website passes it from the server. */

/** A reading, where it came from, and whether the phone is showing something other than today's feed. */
export type RiverReading = { reading: AppWater["reading"]; asOf: string; offline: boolean };

/** A feed older than this is shown as the last figures kept, with their date. */
export const FEED_FRESH_MS = 24 * 60 * 60 * 1000;

/**
 * A figure that is not today's: `offline`, and the reading marked stale, so
 * every surface that shows it (the Snan tab, the sitting, the Patra drawn from
 * the entry it lands in) dates it.
 */
function dated(reading: AppWater["reading"], asOf: string): RiverReading {
  return { reading: reading.kind === "modelled" ? { ...reading, stale: true } : reading, asOf, offline: true };
}

/**
 * The live feed first, while it is fresh and its figure is not the server's
 * stale one. Else that figure, or the last good feed's, dated and offline.
 * Else the usual flow for this week: a "normal" reading with no percentile,
 * dated `today` (an IST civil date), never presented as today's figure.
 */
export function readingFor(
  feed: AppRivers | null,
  cached: AppRivers | null,
  slug: GhatId,
  today: string,
  now: Date = new Date(),
): RiverReading {
  const live = feed?.waters.find((w) => w.slug === slug);
  if (feed && live) {
    const old = now.getTime() - Date.parse(feed.generatedAt) > FEED_FRESH_MS;
    const stale = live.reading.kind === "modelled" && live.reading.stale;
    if (old || stale) return dated(live.reading, feed.generatedAt);
    return { reading: live.reading, asOf: feed.generatedAt, offline: false };
  }
  const kept = cached?.waters.find((w) => w.slug === slug);
  if (cached && kept) return dated(kept.reading, cached.generatedAt);
  return {
    reading: { kind: "normal", cumecs: seasonalNormal(slug, today).median, forDate: today },
    asOf: today,
    offline: true,
  };
}

/** The IST civil date the usual-flow fallback is computed for. */
export function istToday(now: Date = new Date()): string {
  return istDate(now);
}
