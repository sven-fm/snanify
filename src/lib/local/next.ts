import { fill, REMINDERS } from "@/content/app/reminders";
import type { GhatId } from "@/content/muhurat";
import type { Lang } from "@/lib/locales";
import { datedOccasions } from "./dates";
import { localDay } from "./day";
import { brahmaOn, byWeight, listsWater, sayTime } from "./reminders";

/** The next occasion for a water, as the Snan tab's card and the Muhurat card show it. */
export type NextOccasion = {
  name: string;
  day: string;
  window: string;
  /** When that morning's Brahma muhurat ends, in ms: from then the card moves on. */
  ends: number;
};

export type NextOccasionInput = {
  water: GhatId;
  place: { lat: number; lon: number };
  timeZone: string;
  lang: Lang;
  now: Date;
};

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN" };

/** "Sun, 8 Nov" for a civil day. */
export function sayDay(day: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(
    new Date(`${day}T12:00:00Z`),
  );
}

/**
 * The next day this water keeps, from today on, with the person's Brahma
 * muhurat that morning: the occasions that list this water, the monthly
 * Ekadashi left to its own toggle. A span counts from its first day. A day
 * whose Brahma muhurat has ended gives way to the next one.
 */
export function nextOccasion(input: NextOccasionInput): NextOccasion | null {
  const { water, place, timeZone, lang, now } = input;
  const today = localDay(now, timeZone);
  const next = datedOccasions(water, now)
    .filter((d) => listsWater(d.occasion, water) && d.occasion.tier !== "nitya" && d.resolved.date >= today)
    .sort((a, b) => a.resolved.date.localeCompare(b.resolved.date) || byWeight(a, b));
  for (const d of next) {
    const brahma = brahmaOn(place, timeZone, d.resolved.date);
    if (!brahma || brahma.end.getTime() <= now.getTime()) continue;
    return {
      name: d.occasion.name[lang],
      day: sayDay(d.resolved.date, lang),
      window: fill(REMINDERS[lang].window, { from: sayTime(brahma.start, timeZone, lang), to: sayTime(brahma.end, timeZone, lang) }),
      ends: brahma.end.getTime(),
    };
  }
  return null;
}
