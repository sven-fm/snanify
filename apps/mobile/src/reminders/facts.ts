import type { GhatId, Lang } from "@/shared/app";
import { fill } from "~/copy/reminders";
import { MUHURAT } from "~/copy/muhurat";
import { datedOccasions, type DatedOccasion } from "~/reminders/dates";
import { sayDay, sayTime } from "~/reminders/next";
import { addDays, brahmaOn, byWeight, kindsOf, type Place, type ReminderKind } from "~/reminders/plan";
import { localDay } from "~/store/day";

/* What the Muhurat tab says about the person's own place and water: today's
   Brahma muhurat, the days each switch covers, the next Ekadashi, and the coming
   60 days. Every date is the occasion resolver's, kept on the phone by dates.ts. */

export type FactsInput = { water: GhatId; place: Place; timeZone: string; lang: Lang; now: Date };

export type Facts = {
  /** Today's Brahma muhurat start on the person's clock, "05:12", or null where the sun does not rise. */
  brahmaToday: string | null;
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
  const brahma = brahmaOn(place, timeZone, localDay(now, timeZone));
  const ekadashi = ofKind(input, "ekadashi")[0];
  return {
    brahmaToday: brahma ? sayTime(brahma.start, timeZone, lang) : null,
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
  return datedOccasions(input.water, now)
    .filter((d) => d.resolved.date >= today && d.resolved.date <= last && listed(d, input.water))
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
