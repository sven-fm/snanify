import { MUHURAT } from "@/content/app/muhurat";
import { fill } from "@/content/app/reminders";
import type { GhatId } from "@/content/muhurat";
import type { Lang } from "@/lib/locales";
import { datedOccasions, type DatedOccasion } from "./dates";
import { addDays, localDay } from "./day";
import { sayDay } from "./next";
import { brahmaOn, byWeight, kindsOf, sayTime, type Place, type ReminderKind } from "./reminders";

/* What the Muhurat tab says about the person's own place and water: today's
   Brahma muhurat, the days each switch covers, the next Ekadashi, and the coming
   60 days. Every date is the occasion resolver's, kept by dates.ts. */

export type FactsInput = { water: GhatId; place: Place; timeZone: string; lang: Lang; now: Date };

export type Facts = {
  /** Today's Brahma muhurat start on the person's clock, "5:12 AM", or null where the sun does not rise. */
  brahmaToday: string | null;
  /** When today's begins, in ms: once it has, the tab says tomorrow's. */
  brahmaTodayAt: number | null;
  /** Tomorrow's start, said the same way. */
  brahmaTomorrow: string | null;
  riverNames: string[];
  festivalNames: string[];
  /** "Sat 31 Oct", or null. */
  nextEkadashi: string | null;
};

const SHOWN = 3;

/** The monthly days are tier nitya; only they and the other kinds that the plan reminds for are listed. */
function listed(d: DatedOccasion, water: GhatId, kind?: ReminderKind): boolean {
  const kinds = kindsOf(d.occasion, water);
  const monthly = kinds.includes("moon") || kinds.includes("ekadashi");
  return (kind ? kinds.includes(kind) : kinds.length > 0) && (d.occasion.tier !== "nitya" || monthly);
}

/** A named day (Vaikuntha Ekadashi, Mauni Amavasya, Makar Sankranti) is the
    month's own Ekadashi, Purnima, Amavasya or Sankranti: where both fall
    together, the list says the named one. A sankranti is one crossing of the
    sun, kept on the day it happens or the next, so its two rows may sit a day apart. */
export function namedOverMonthly(days: readonly DatedOccasion[]): DatedOccasion[] {
  const named = days.filter((d) => d.occasion.cadence !== "monthly" && d.resolved.kind !== "span");
  const apart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;
  const doubled = (m: DatedOccasion) =>
    named.some((n) => {
      if (n.occasion.rule.kind !== m.occasion.rule.kind) return false;
      if (m.occasion.rule.kind === "tithi") return n.resolved.date === m.resolved.date && n.occasion.rule.tithi === m.occasion.rule.tithi;
      return m.occasion.rule.kind === "solar-ingress" && apart(n.resolved.date, m.resolved.date) <= 1;
    });
  return days.filter((d) => d.occasion.cadence !== "monthly" || !doubled(d));
}

const IST = "Asia/Kolkata";
export const UPCOMING_DAYS = 60;

/** The occasions from today on that remind under one kind, nearest first. */
function ofKind(input: FactsInput, kind: ReminderKind) {
  const today = localDay(input.now, input.timeZone);
  return datedOccasions(input.water, input.now)
    .filter((d) => d.resolved.date >= today && listed(d, input.water, kind))
    .sort((a, b) => a.resolved.date.localeCompare(b.resolved.date) || byWeight(a, b));
}

function firstNames(input: FactsInput, kind: ReminderKind): string[] {
  return [...new Set(ofKind(input, kind).map((d) => d.occasion.name[input.lang]))].slice(0, SHOWN);
}

export function muhuratFacts(input: FactsInput): Facts {
  const { place, timeZone, lang, now } = input;
  const today = localDay(now, timeZone);
  const brahma = brahmaOn(place, timeZone, today);
  const tomorrow = brahmaOn(place, timeZone, addDays(today, 1));
  const ekadashi = ofKind(input, "ekadashi")[0];
  return {
    brahmaToday: brahma ? sayTime(brahma.start, timeZone, lang) : null,
    brahmaTodayAt: brahma ? brahma.start.getTime() : null,
    brahmaTomorrow: tomorrow ? sayTime(tomorrow.start, timeZone, lang) : null,
    riverNames: firstNames(input, "river"),
    festivalNames: firstNames(input, "festival"),
    nextEkadashi: ekadashi ? sayDay(ekadashi.resolved.date, lang) : null,
  };
}

export type UpcomingRow = { key: string; name: string; day: string; local: string; ist: string };

/** The next 60 days of the four kinds of occasion, with the Brahma muhurat on the person's clock and in IST. */
export function upcomingRows(input: FactsInput & { city: string }): UpcomingRow[] {
  const { place, timeZone, lang, now, city } = input;
  const c = MUHURAT[lang].upcoming;
  const today = localDay(now, timeZone);
  const last = addDays(today, UPCOMING_DAYS);
  const days = datedOccasions(input.water, now).filter(
    (d) => d.resolved.date >= today && d.resolved.date <= last && listed(d, input.water),
  );
  return namedOverMonthly(days)
    .sort((a, b) => a.resolved.date.localeCompare(b.resolved.date) || byWeight(a, b))
    .flatMap((d) => {
      const brahma = brahmaOn(place, timeZone, d.resolved.date);
      if (!brahma) return [];
      const span = (zone: string) => ({ from: sayTime(brahma.start, zone, lang), to: sayTime(brahma.end, zone, lang) });
      return [
        {
          key: `${d.occasion.slug}-${d.resolved.date}`,
          name: d.occasion.name[lang],
          day: sayDay(d.resolved.date, lang),
          local: fill(c.local, { city, ...span(timeZone) }),
          ist: fill(c.ist, span(IST)),
        },
      ];
    });
}

/** The line under "Every morning" for a reminder at Brahma muhurat: today's hour until it has
    begun, then tomorrow's, since that is the next one to ring. */
export function brahmaLine(facts: Pick<Facts, "brahmaToday" | "brahmaTodayAt" | "brahmaTomorrow"> | null, now: Date, lang: Lang): string {
  const c = MUHURAT[lang].daily;
  if (!facts) return c.brahmaNoTime;
  const ahead = facts.brahmaTodayAt !== null && facts.brahmaTodayAt > now.getTime();
  if (facts.brahmaToday && ahead) return fill(c.brahma, { time: facts.brahmaToday });
  if (facts.brahmaTomorrow) return fill(c.brahmaTomorrow, { time: facts.brahmaTomorrow });
  return facts.brahmaToday ? fill(c.brahma, { time: facts.brahmaToday }) : c.brahmaNoTime;
}
