import { cityDay, getGhat, readTithi, type City, type GhatId, type Lang, type Occasion } from "@/shared/app";
import { datedOccasions, type DatedOccasion } from "~/reminders/dates";
import { fill, REMINDERS } from "~/copy/reminders";
import { tithiNames } from "~/sitting/tithi";
import { localDay } from "~/store/day";
import type { ReminderSettings } from "~/store/settings";

/* The reminders, planned. Every time comes from the sky over the person's own
   place, on the person's own clock: the daily one at the start of their Brahma
   muhurat (or at the time they picked), and an occasion's at the start of
   their Brahma muhurat on that occasion's civil date. The occasion dates are
   the site's own resolver (src/lib/occasions.ts), computed at the person's
   water and checked against Drik Panchang.

   ONE A MORNING. An occasion replaces that day's daily reminder. When two
   occasions share a day, the person's river comes first, then the great
   festivals, then the moon, then Ekadashi. The daily reminder names the day's
   tithi with its paksha, read at that day's sunrise over the person's place
   (the udaya tithi, which names the whole civil day).

   ONE AN EVENING. At 19:30 on the person's clock, the evening before an
   occasion morning, one reminder names tomorrow's day and its Brahma muhurat.
   It is the same occasion the morning names, so two occasions on one day
   still make one evening. An evening already past is dropped.

   AT MOST SIXTY. iOS keeps 64 pending local notifications, and the plan is
   made again on every open. The budget is spent in this order: first the
   mornings (daily and occasion), nearest first, up to sixty; then the
   evenings, nearest first, in whatever room the mornings leave. A tight
   budget therefore drops evenings before it drops a single morning. */

export type ReminderKind = "daily" | "river" | "moon" | "ekadashi" | "festival";

export type Reminder = {
  id: string;
  at: Date;
  kind: ReminderKind;
  /** A morning reminder, or the evening before an occasion. */
  when: "morning" | "evening";
  title: string;
  body: string;
};

export type Place = { lat: number; lon: number };

export type PlanInput = {
  settings: ReminderSettings;
  place: Place;
  timeZone: string;
  water: GhatId;
  lang: Lang;
  now: Date;
  days?: number;
};

export const MAX_REMINDERS = 60;
const DEFAULT_DAYS = 30;
/** The evening-before reminder, on the person's own clock. */
export const EVENING = { hour: 19, minute: 30 };

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN" };

/** "05:41" on the person's clock. */
export function sayTime(at: Date, zone: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
}

/* --- the person's clock -------------------------------------------------- */

function wall(at: Date, zone: string): { y: number; m: number; d: number; h: number; min: number } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), h: Number(p.hour), min: Number(p.minute) };
}

/** The instant the wall clock of `zone` reads `hour:minute` on `day` ("2026-11-24"). */
export function atLocal(day: string, hour: number, minute: number, zone: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  const wanted = Date.UTC(y, m - 1, d, hour, minute);
  let t = wanted;
  /* Two passes settle the zone's offset, including on the day a clock changes. */
  for (let i = 0; i < 2; i += 1) {
    const w = wall(new Date(t), zone);
    t += wanted - Date.UTC(w.y, w.m - 1, w.d, w.h, w.min);
  }
  return new Date(t);
}

/** `day` moved by `n` calendar days. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}

/** The person's sunrise and Brahma muhurat on a local day, from the shared `cityDay` at their own coordinates. */
function skyOn(place: Place, zone: string, day: string): { sunrise: Date; brahma: { start: Date; end: Date } } | null {
  const here: City = {
    slug: "here",
    name: { en: "", hi: "" },
    countryCode: "",
    country: { en: "", hi: "" },
    zone: zone as City["zone"],
    lat: place.lat,
    lon: place.lon,
  };
  const d = cityDay(here, atLocal(day, 12, 0, zone));
  return d && d.date === day ? { sunrise: d.sunrise, brahma: d.brahma } : null;
}

/** The person's Brahma muhurat on a local day, from the shared `cityDay` at their own coordinates. */
export function brahmaOn(place: Place, zone: string, day: string): { start: Date; end: Date } | null {
  return skyOn(place, zone, day)?.brahma ?? null;
}

/** The tithi with its paksha that names a local day: the one at its sunrise, or at `fallback` where the sun does not rise. */
export function tithiOf(sunrise: Date | null, fallback: Date, lang: Lang): string {
  return tithiNames(readTithi(sunrise ?? fallback))[lang];
}

/* --- the occasions ------------------------------------------------------- */

export type { DatedOccasion };

const TIER_RANK: Record<Occasion["tier"], number> = { mahaparva: 0, parva: 1, punya: 2, nitya: 3 };

/** The monthly days kept by their own toggle, whatever water lists them. */
const GENERIC: Record<string, ReminderKind> = { purnima: "moon", amavasya: "moon", ekadashi: "ekadashi" };

export function listsWater(o: Occasion, water: GhatId): boolean {
  return o.ghats.some((g) => g.id === water);
}

/** Greater tier first, then a single day before a span. */
export function byWeight(a: DatedOccasion, b: DatedOccasion): number {
  return (
    TIER_RANK[a.occasion.tier] - TIER_RANK[b.occasion.tier] ||
    Number(a.resolved.kind === "span") - Number(b.resolved.kind === "span")
  );
}

/** The kinds an occasion can remind as, in order of preference. */
export function kindsOf(o: Occasion, water: GhatId): ReminderKind[] {
  const generic = GENERIC[o.slug];
  if (generic) return [generic];
  const great = o.tier === "mahaparva" ? (["festival"] as const) : [];
  return listsWater(o, water) ? ["river", ...great] : [...great];
}

function enabled(kind: ReminderKind, s: ReminderSettings): boolean {
  if (kind === "river") return s.riverDays;
  if (kind === "moon") return s.moon;
  if (kind === "ekadashi") return s.ekadashi;
  if (kind === "festival") return s.festivals;
  return s.daily;
}

const KIND_RANK: Record<ReminderKind, number> = { river: 0, festival: 1, moon: 2, ekadashi: 3, daily: 4 };

/** The occasion each civil day reminds for, under the person's toggles. A span reminds on its first day. */
function occasionDays(water: GhatId, now: Date, days: number, s: ReminderSettings): Map<string, DatedOccasion & { kind: ReminderKind }> {
  const byDay = new Map<string, DatedOccasion & { kind: ReminderKind }>();
  // The window runs two days past the plan, so every local day it covers is inside it.
  for (const d of datedOccasions(water, now, days + 2)) {
    const kind = kindsOf(d.occasion, water).find((k) => enabled(k, s));
    if (!kind) continue;
    const held = byDay.get(d.resolved.date);
    const better = !held || KIND_RANK[kind] - KIND_RANK[held.kind] < 0 || (kind === held.kind && byWeight(d, held) < 0);
    if (better) byDay.set(d.resolved.date, { ...d, kind });
  }
  return byDay;
}

/* --- the plan ------------------------------------------------------------ */

export function planReminders(input: PlanInput): Reminder[] {
  const { settings, place, timeZone, water, lang, now } = input;
  const days = input.days ?? DEFAULT_DAYS;
  const copy = REMINDERS[lang].notify;
  const river = getGhat(water)?.river[lang] ?? "";
  const occasions = occasionDays(water, now, days, settings);
  const today = localDay(now, timeZone);
  const mornings: Reminder[] = [];
  const evenings: Reminder[] = [];

  for (let i = 0; i < days; i += 1) {
    const day = addDays(today, i);
    const sky = skyOn(place, timeZone, day);
    const brahma = sky?.brahma ?? null;
    const occasion = occasions.get(day);
    if (occasion && brahma) {
      const span = occasion.resolved.kind === "span";
      const name = occasion.occasion.name[lang];
      mornings.push({
        id: `${occasion.kind}-${day}`,
        at: brahma.start,
        kind: occasion.kind,
        when: "morning",
        title: fill(span ? copy.spanTitle : copy.dayTitle, { occasion: name }),
        body: fill(copy.occasionBody, { river }),
      });
      // The evening before, on the person's clock; the first day of the plan has its evening behind it.
      if (i > 0) {
        evenings.push({
          id: `evening-${occasion.kind}-${day}`,
          at: atLocal(addDays(day, -1), EVENING.hour, EVENING.minute, timeZone),
          kind: occasion.kind,
          when: "evening",
          title: fill(span ? copy.eveningSpanTitle : copy.eveningTitle, { occasion: name }),
          body: fill(copy.eveningBody, { time: sayTime(brahma.start, timeZone, lang), river }),
        });
      }
      continue;
    }
    if (!settings.daily) continue;
    const fixed = settings.dailyAt === "brahma" ? null : settings.dailyAt;
    /* Where the sun does not rise, there is no Brahma muhurat to name; that day has no daily reminder. */
    const at = fixed ? atLocal(day, fixed.hour, fixed.minute, timeZone) : brahma?.start;
    if (!at) continue;
    mornings.push({
      id: `daily-${day}`,
      at,
      kind: "daily",
      when: "morning",
      title: fixed ? copy.fixedTitle : copy.brahmaTitle,
      body: fill(copy.dailyBody, { tithi: tithiOf(sky?.sunrise ?? null, at, lang), river }),
    });
  }

  const future = (rs: Reminder[]) => rs.filter((r) => r.at.getTime() > now.getTime()).sort((a, b) => a.at.getTime() - b.at.getTime());
  /* The budget: mornings first, then evenings in the room left. */
  const kept = future(mornings).slice(0, MAX_REMINDERS);
  const room = MAX_REMINDERS - kept.length;
  const extra = room > 0 ? future(evenings).slice(0, room) : [];
  return [...kept, ...extra].sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** The occasion this water keeps on the person's local today, in both editions, or null. */
export function occasionToday(water: GhatId, now: Date, timeZone: string): Record<Lang, string> | null {
  const today = localDay(now, timeZone);
  const hits = datedOccasions(water, now)
    .filter((d) => listsWater(d.occasion, water))
    .filter((d) => (d.resolved.kind === "span" && d.resolved.to ? d.resolved.date <= today && today <= d.resolved.to : d.resolved.date === today))
    .sort(byWeight);
  return hits[0] ? { ...hits[0].occasion.name } : null;
}
