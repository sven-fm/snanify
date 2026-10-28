import type { AppRivers, AppWater } from "@/lib/app-rivers";
import { istDate, seasonalNormal, type GhatId } from "@/shared/app";

const ORIGIN = process.env.EXPO_PUBLIC_API_ORIGIN || "https://www.snanify.com";
export const FEED_URL = `${ORIGIN}/api/app/v1/rivers`;

/** A reading, where it came from, and whether the phone is showing something other than today's feed. */
export type RiverReading = { reading: AppWater["reading"]; asOf: string; offline: boolean };

/**
 * The live feed first. Else the last good feed, with its own date and offline set.
 * Else the usual flow for this week: a "normal" reading with no percentile, dated
 * `today` (an IST civil date), never presented as today's figure.
 */
export function readingFor(
  feed: AppRivers | null,
  cached: AppRivers | null,
  slug: GhatId,
  today: string,
): RiverReading {
  const live = feed?.waters.find((w) => w.slug === slug);
  if (feed && live) return { reading: live.reading, asOf: feed.generatedAt, offline: false };
  const kept = cached?.waters.find((w) => w.slug === slug);
  if (cached && kept) return { reading: kept.reading, asOf: cached.generatedAt, offline: true };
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

function isWater(value: unknown): value is AppWater {
  const w = value as AppWater | null;
  const kind = (w?.reading as { kind?: unknown } | null | undefined)?.kind;
  return (
    typeof w === "object" &&
    w !== null &&
    typeof w.slug === "string" &&
    typeof w.reading === "object" &&
    w.reading !== null &&
    (kind === "modelled" || kind === "normal") &&
    (w.windows === undefined || Array.isArray(w.windows))
  );
}

/** The feed with malformed waters dropped, or null when it is not a feed at all. */
function cleanFeed(value: unknown): AppRivers | null {
  const v = value as AppRivers | null;
  if (!v || typeof v.generatedAt !== "string" || !Array.isArray(v.waters)) return null;
  return { ...v, waters: v.waters.filter(isWater) };
}

/** One request for the feed. Resolves null on any failure, so the caller falls to the cache. */
export async function fetchFeed(timeoutMs = 10_000): Promise<AppRivers | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(FEED_URL, { signal: ctl.signal });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    return cleanFeed(body);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
