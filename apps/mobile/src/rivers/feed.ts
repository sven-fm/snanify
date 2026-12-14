import type { AppRivers, AppWater } from "@/lib/app-rivers";

/* The reading a surface shows moved to src/lib/local/reading.ts, one
   definition for the phone and the site. This file keeps the app's import
   path and the phone's own fetch of the feed. */

export { FEED_FRESH_MS, readingFor, istToday, type RiverReading } from "@/shared/app";

const ORIGIN = process.env.EXPO_PUBLIC_API_ORIGIN || "https://www.snanify.com";
export const FEED_URL = `${ORIGIN}/api/app/v1/rivers`;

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
