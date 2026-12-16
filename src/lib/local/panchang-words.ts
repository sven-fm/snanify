import { PANCHANG } from "@/content/app/panchang";
import { fill } from "@/content/app/reminders";
import type { Lang } from "@/lib/locales";
import { localDay } from "./day";
import { sayDay } from "./next";
import type { DayPanchang } from "./panchang";
import { sayTime } from "./reminders";

/* The panchang's readings as the card and the screen say them. Every time is on
   the person's clock; one that falls on another day carries its date. */

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN" };

/** "8:46 AM", or "Mon, 14 Dec, 8:46 AM" when the instant falls on another day than `day`. */
export function clockOn(at: Date, day: string, zone: string, lang: Lang): string {
  const time = sayTime(at, zone, lang);
  const on = localDay(at, zone);
  return on === day ? time : `${sayDay(on, lang)}, ${time}`;
}

/** "Shukla Panchami". Purnima and Amavasya keep their paksha too, as the almanac prints them. */
export function tithiWords(p: DayPanchang, lang: Lang): string {
  return `${PANCHANG[lang].pakshaShort[p.tithi.paksha]} ${p.tithi.name[lang]}`;
}

/** The tithi's end, "until 8:46 AM", or null where the library gives none. */
export function tithiUntil(p: DayPanchang, zone: string, lang: Lang): string | null {
  return p.tithi.endsAt ? fill(PANCHANG[lang].until, { time: clockOn(p.tithi.endsAt, p.day, zone, lang) }) : null;
}

/** The card's nakshatra: never a bare name near an edge, both names when contested. */
export function nakshatraShort(p: DayPanchang, lang: Lang): string {
  const c = PANCHANG[lang];
  const name = p.nakshatra.name[lang];
  if (p.nakshatra.boundary === "contested" && p.nakshatra.other) return fill(c.cardOr, { name, other: p.nakshatra.other.name[lang] });
  if (p.nakshatra.boundary === "near-edge") return fill(c.cardNear, { name });
  return name;
}

/** The screen's nakshatra: the name and pada, then its end, its edge, or the other ayanamsa's name. */
export function nakshatraWords(p: DayPanchang, zone: string, lang: Lang): { value: string; sub: string | null } {
  const c = PANCHANG[lang];
  const value = `${p.nakshatra.name[lang]}, ${fill(c.pada, { n: String(p.nakshatra.pada) })}`;
  const until = p.nakshatra.leavesAt ? fill(c.until, { time: clockOn(p.nakshatra.leavesAt, p.day, zone, lang) }) : null;
  if (p.nakshatra.boundary === "contested" && p.nakshatra.other) {
    return { value, sub: fill(c.contested, { ayanamsa: p.nakshatra.other.ayanamsa[lang], name: p.nakshatra.other.name[lang] }) };
  }
  if (p.nakshatra.boundary === "near-edge" && until) return { value, sub: fill(c.nearEdge, { until }) };
  return { value, sub: until };
}

/** The card's second small line: sunrise and the start of Brahma muhurat, or the sun below the horizon. */
export function sunWords(p: DayPanchang, zone: string, lang: Lang): string {
  const c = PANCHANG[lang];
  if (!p.sunrise || !p.brahma) return c.sunDown;
  return fill(c.cardSun, { sunrise: sayTime(p.sunrise, zone, lang), brahma: sayTime(p.brahma.start, zone, lang) });
}

/** "37% lit". */
export function litWords(p: DayPanchang, lang: Lang): string {
  return fill(PANCHANG[lang].lit, { n: String(Math.round(p.moon.illumination * 100)) });
}

/** "Sunday, 13 December" in the person's language. */
export function sayLongDay(day: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${day}T12:00:00Z`));
}

/** The stepper's two lines: "Sun" and "13". */
export function stepWords(day: string, lang: Lang): { weekday: string; date: string } {
  const at = new Date(`${day}T12:00:00Z`);
  return {
    weekday: new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "UTC", weekday: "short" }).format(at),
    date: String(Number(day.slice(8, 10))),
  };
}
