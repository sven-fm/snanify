import { useEffect, useRef, useState } from "react";
import type { GhatId, Lang } from "@/shared/app";
import { fill, REMINDERS } from "~/copy/reminders";
import { datedOccasions } from "~/reminders/dates";
import { brahmaOn, byWeight, listsWater } from "~/reminders/plan";
import { localDay } from "~/store/day";

/** The next occasion for a water, as the Snan tab's card and the Muhurat card show it. */
export type NextOccasion = { name: string; day: string; window: string };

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

/** "05:41" on the person's clock. */
export function sayTime(at: Date, zone: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
}

/**
 * The next day this water keeps, from today on, with the person's Brahma
 * muhurat that morning: the occasions that list this water, the monthly
 * Ekadashi left to its own toggle. A span counts from its first day.
 */
export function nextOccasion(input: NextOccasionInput): NextOccasion | null {
  const { water, place, timeZone, lang, now } = input;
  const today = localDay(now, timeZone);
  const next = datedOccasions(water, now)
    .filter((d) => listsWater(d.occasion, water) && d.occasion.tier !== "nitya" && d.resolved.date >= today)
    .sort((a, b) => a.resolved.date.localeCompare(b.resolved.date) || byWeight(a, b));
  for (const d of next) {
    const brahma = brahmaOn(place, timeZone, d.resolved.date);
    if (!brahma) continue;
    return {
      name: d.occasion.name[lang],
      day: sayDay(d.resolved.date, lang),
      window: fill(REMINDERS[lang].window, { from: sayTime(brahma.start, timeZone, lang), to: sayTime(brahma.end, timeZone, lang) }),
    };
  }
  return null;
}

/**
 * `nextOccasion` for a screen, computed after the frame: the first reading of a
 * day in India works out weeks of the sky, and the screen draws before it. Null
 * until it is in, so the card simply appears.
 */
export function useNextOccasion(input: NextOccasionInput | null): NextOccasion | null {
  const [found, setFound] = useState<{ key: string; value: NextOccasion | null } | null>(null);
  const key = input
    ? [input.water, input.place.lat, input.place.lon, input.timeZone, input.lang, localDay(input.now, input.timeZone)].join("|")
    : "";
  const latest = useRef(input);
  latest.current = input;
  useEffect(() => {
    if (!key) return;
    const id = setTimeout(() => {
      const now = latest.current;
      if (now) setFound({ key, value: nextOccasion(now) });
    }, 0);
    return () => clearTimeout(id);
  }, [key]);
  return found && found.key === key ? found.value : null;
}
