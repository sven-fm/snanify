import type { PatraEntry } from "@/shared/app";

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
