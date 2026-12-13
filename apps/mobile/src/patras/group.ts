import type { Lang } from "@/shared/app";
import type { PatraEntry } from "~/store/patras";

/* The Patras tab's shelf: entries by month, newest first, and the three counts. */

const locale = (lang: Lang) => (lang === "hi" ? "hi-IN" : "en-GB");

/** A civil day "YYYY-MM-DD" read at noon UTC, so no zone moves it. */
function civil(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}

/** "October 2026" for a civil day. */
export function monthName(day: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(civil(day));
}

/** "Wed 28" for a civil day. */
export function dayLabel(day: string, lang: Lang): string {
  const at = civil(day);
  const weekday = new Intl.DateTimeFormat(locale(lang), { weekday: "short", timeZone: "UTC" }).format(at);
  const date = new Intl.DateTimeFormat(locale(lang), { day: "numeric", timeZone: "UTC" }).format(at);
  return `${weekday} ${date}`;
}

/** Months newest first, and the entries inside each newest first. */
export function groupByMonth(entries: PatraEntry[], lang: Lang): { month: string; entries: PatraEntry[] }[] {
  const sorted = [...entries].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  const groups: { key: string; month: string; entries: PatraEntry[] }[] = [];
  for (const e of sorted) {
    const key = e.day.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.entries.push(e);
    else groups.push({ key, month: monthName(e.day, lang), entries: [e] });
  }
  return groups.map(({ month, entries: list }) => ({ month, entries: list }));
}

export function counts(entries: PatraEntry[]): { mornings: number; waters: number; sent: number } {
  return {
    mornings: entries.length,
    waters: new Set(entries.map((e) => e.water)).size,
    sent: entries.filter((e) => e.shared).length,
  };
}
