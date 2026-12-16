import { SNAN, type Lang, type PatraEntry, type SkyClock } from "@/shared/app";

/* The Snan tab's pure parts, tested in node (tests/unit/home.test.ts). */

/**
 * The one pinned press on the Snan tab: Share once today's sheet exists,
 * Begin while today is open, and null in the hydrating render, before the
 * browser's stores have been read.
 */
export function pinnedPress(entries: PatraEntry[] | null, today: string): "begin" | "share" | null {
  if (entries === null) return null;
  return entries.some((e) => e.day === today) ? "share" : "begin";
}

/** The browser's own zone, the one the mark judges a day in. */
export function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/**
 * The line under the gauge when the browser keeps another clock than the
 * person's city (the app's Snan tab, `away`): "Your phone is on Berlin time.
 * These times are Edison's." Null where the two clocks agree.
 */
export function awayLine(sky: SkyClock, lang: Lang): string | null {
  if (!sky.awayIn) return null;
  return SNAN[lang].tab.away.replace("{phone}", sky.awayIn).replace("{city}", sky.city);
}
