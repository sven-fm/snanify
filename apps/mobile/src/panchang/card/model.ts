import { flowFigure, rankWords, type Lang } from "@/shared/app";
import { PANCHANG } from "~/copy/panchang";
import { fill } from "~/copy/reminders";
import { readingWords } from "~/copy/snan";
import type { DayPanchang } from "~/panchang/facts";
import { clockOn, nakshatraWords, tithiUntil, tithiWords } from "~/panchang/words";
import { sayTime } from "~/reminders/next";
import type { RiverReading } from "~/rivers/feed";

/* ---------------------------------------------------------------------------
   One day's panchang as the words on the image sent to the family.

   The same readings and the same words as the Panchang screen (words.ts):
   the tithi with its paksha, the nakshatra with its edge, the sun's times,
   Brahma muhurat, moonrise when the moon rises that day. The river's figure
   joins only on today's card, and only when the live feed has today's
   modelled figure: a dated or seasonal figure stays on the phone.

   It carries no names, no photograph and no sankalp: the input holds none.
   --------------------------------------------------------------------------- */

export type CardRow = { key: string; label: string; value: string; sub: string | null };

export type PanchangCardModel = {
  lang: Lang;
  day: string;
  /** "Today's panchang" or "Monday's panchang": the headline, set in capitals, and the share line's opening. */
  what: string;
  /** "Sunday, 13 December 2026". */
  date: string;
  /** "Toronto", or null for a place with no city's name. */
  city: string | null;
  /** "Shukla Ekadashi", the largest line. */
  tithi: string;
  /** "Shukla paksha, the bright half, until 08:46". */
  tithiSub: string | null;
  moon: { illumination: number; waxing: boolean };
  /** The day the person's river keeps, or null. */
  occasion: string | null;
  rows: CardRow[];
  /**
   * Today's live figure for the person's river, or null: the flow beside the
   * gauge, and its rank in words on a line of its own under it.
   */
  river: { name: string; city: string; state: string; figure: string; rank: string; percentile: number } | null;
  /** How the tithi, nakshatra and moon are read: at sunrise, or at noon. */
  note: string;
  /** Eight hex digits; the river at the foot is drawn from them. */
  seed: string;
  site: "snanify.com";
};

export type CardInput = {
  p: DayPanchang;
  zone: string;
  lang: Lang;
  /** Whether `p.day` is the person's today. */
  today: boolean;
  city: string | null;
  occasion: string | null;
  /** The person's river and its reading as the Snan tab reads it (`readingFor`), or null. */
  river: { name: string; city: string; reading: RiverReading } | null;
};

const LOCALE: Record<Lang, string> = { en: "en-GB", hi: "hi-IN" };
const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** "Monday" in the person's language. */
export function weekdayOf(day: string, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "UTC", weekday: "long" }).format(noon(day));
}

/** "Sunday, 13 December 2026", "सोमवार, 14 दिसंबर 2026". Built from its parts: the
   punctuation between them is ICU's to change (Node 26's Hindi puts a comma before
   the year), and the card prints the same text on every engine. */
export function fullDate(day: string, lang: Lang): string {
  const month = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" })
    .formatToParts(noon(day))
    .find((x) => x.type === "month")!.value;
  return `${weekdayOf(day, lang)}, ${Number(day.slice(8, 10))} ${month} ${Number(day.slice(0, 4))}`;
}

/** The card's name: "Today's panchang", or "Monday's panchang" for another day. */
export function cardName(day: string, today: boolean, lang: Lang): string {
  const c = PANCHANG[lang];
  return today ? c.cardToday : fill(c.cardDay, { weekday: weekdayOf(day, lang) });
}

/* FNV-1a, 32 bits, as eight hex digits: the same day at the same place always
   draws the same river. As `seedOf` in src/patra/model.ts, where it is private. */
function seedOf(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** The rows under the tithi, in the screen's words and with its edge handling. */
function rowsOf(p: DayPanchang, zone: string, lang: Lang): CardRow[] {
  const c = PANCHANG[lang];
  const nak = nakshatraWords(p, zone, lang);
  const rows: CardRow[] = [
    { key: "nakshatra", label: c.rows.nakshatra, value: nak.value, sub: nak.sub },
    { key: "sunrise", label: c.rows.sunrise, value: p.sunrise ? sayTime(p.sunrise, zone, lang) : c.sunDown, sub: null },
  ];
  if (p.sunset) rows.push({ key: "sunset", label: c.rows.sunset, value: sayTime(p.sunset, zone, lang), sub: null });
  if (p.brahma) {
    const value = fill(c.window, { from: clockOn(p.brahma.start, p.day, zone, lang), to: clockOn(p.brahma.end, p.day, zone, lang) });
    rows.push({ key: "brahma", label: c.rows.brahma, value, sub: null });
  }
  if (p.moonrise) rows.push({ key: "moonrise", label: c.rows.moonrise, value: sayTime(p.moonrise, zone, lang), sub: null });
  return rows;
}

export function panchangCardModel({ p, zone, lang, today, city, occasion, river }: CardInput): PanchangCardModel {
  const c = PANCHANG[lang];
  const live = today && river && !river.reading.offline && river.reading.reading.kind === "modelled" ? river : null;
  const words = live ? readingWords(live.reading.reading, { river: live.name, city: live.city }, lang, false) : null;
  return {
    lang,
    day: p.day,
    what: cardName(p.day, today, lang),
    date: fullDate(p.day, lang),
    city,
    tithi: tithiWords(p, lang),
    tithiSub: [c.paksha[p.tithi.paksha], tithiUntil(p, zone, lang)].filter(Boolean).join(", ") || null,
    moon: { illumination: p.moon.illumination, waxing: p.moon.waxing },
    occasion,
    rows: rowsOf(p, zone, lang),
    river:
      live && words && words.percentile !== null
        ? {
            name: live.name,
            city: live.city,
            state: words.state,
            figure: flowFigure(live.reading.reading.cumecs),
            rank: rankWords(words.percentile, lang, "long"),
            percentile: words.percentile,
          }
        : null,
    note: p.sunrise ? c.readAtSunrise : c.readAtNoon,
    seed: seedOf([p.day, p.tithi.name.en, city ?? "", live ? Math.round(words?.percentile ?? 0) : "normal"].join("|")),
    site: "snanify.com",
  };
}
