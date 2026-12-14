import type { Lang } from "@/lib/locales";
import { cityBySlug, type City } from "@/content/cities";
import { GHAT_BY_ID, type Occasion } from "@/content/muhurat";
import { cityDay } from "@/lib/city-day";
import { GAUGE_BY_SLUG, seasonalNormal, type SeasonalNormal, type WaterSlug } from "@/lib/riverdata";
import type { ResolvedDate } from "@/lib/occasions";
import { matchesOccasionRule } from "@/lib/sky";

/* ---------------------------------------------------------------------------
   "From our data": the two slots a long read can hold, filled from the same
   code the rest of the site prints its figures with.

   The mornings: Brahma muhurat and sunrise from src/lib/city-day.ts, at the
   occasion's ghats and at seven cities abroad, on that place's own clock. A
   tithi occasion is placed on the local morning whose sunrise holds the tithi
   (the udaya rule the resolver keeps at the ghat), looked for a day either
   side of India's date; a sankranti is placed on India's morning, with the
   crossing said on the local clock.

   The flow: the usual flow for the week of the date at each water that keeps
   the day, from seasonalNormal in src/lib/riverdata.ts. A usual week of a
   modelled record, never a reading and never a forecast.
   --------------------------------------------------------------------------- */

/** Abroad, in the order a reader scans: west to east. All in CITIES, all
    indexed city pages. */
export const ABROAD = ["houston", "new-york", "toronto", "london", "dubai", "singapore", "sydney"] as const;

/** At most this many of the occasion's own ghats, in the record's order. */
const GHATS_SHOWN = 3;

export interface Morning {
  readonly key: string;
  readonly place: string;
  readonly region: string;
  readonly zone: string;
  /** The local civil date of the morning, "2026-12-20". */
  readonly date: string;
  readonly brahmaStart: Date;
  readonly brahmaEnd: Date;
  readonly sunrise: Date;
  /** The tithi read at that sunrise, for a tithi occasion. */
  readonly tithi?: string;
  /** The ingress on the local clock, for a sankranti. */
  readonly crossing?: Date;
}

const DAY_MS = 86_400_000;

const shift = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Noon UTC on a civil day sits inside that same civil day from UTC-11 to
    UTC+11, which covers every place this slot prints. */
const onDay = (day: string) => new Date(`${day}T12:00:00Z`);

/** A ghat as a place the city clock can read: its own coordinates and zone. */
export function ghatAsCity(slug: WaterSlug): City | null {
  const ghat = GHAT_BY_ID[slug];
  const gauge = GAUGE_BY_SLUG[slug];
  if (!ghat || !gauge) return null;
  return {
    slug,
    name: { en: `${ghat.ghat.en}, ${ghat.city.en}`, hi: `${ghat.ghat.hi}, ${ghat.city.hi}` },
    countryCode: "IN",
    country: { en: "India", hi: "भारत" },
    zone: ghat.zone,
    lat: gauge.ghat[0],
    lon: gauge.ghat[1],
  };
}

function morningAt(city: City, occasion: Occasion, resolved: ResolvedDate, lang: Lang): Morning | null {
  const byTithi = occasion.rule.kind === "tithi" || occasion.rule.kind === "tithi-range";
  let day = cityDay(city, onDay(resolved.date));
  if (byTithi && day && !matchesOccasionRule(day.tithi, occasion.rule)) {
    /* The tithi at this place's sunrise on India's date is another one: the
       morning that holds it is the one before or the one after. */
    for (const n of [-1, 1]) {
      const other = cityDay(city, onDay(shift(resolved.date, n)));
      if (other && matchesOccasionRule(other.tithi, occasion.rule)) {
        day = other;
        break;
      }
    }
  }
  if (!day) return null;
  return {
    key: city.slug,
    place: city.name[lang],
    region: city.country[lang],
    zone: city.zone,
    date: day.date,
    brahmaStart: day.brahma.start,
    brahmaEnd: day.brahma.end,
    sunrise: day.sunrise,
    tithi: byTithi ? day.tithi.name[lang] : undefined,
    crossing: resolved.kind === "instant" && resolved.instant ? new Date(resolved.instant) : undefined,
  };
}

/** The occasion's morning at its first ghats and at the cities abroad. */
export function morningsFor(occasion: Occasion, resolved: ResolvedDate | undefined, lang: Lang): readonly Morning[] {
  if (!resolved || resolved.kind === "span") return [];
  const ghats = occasion.ghats
    .slice(0, GHATS_SHOWN)
    .map((g) => ghatAsCity(g.id))
    .filter((c): c is City => c !== null);
  const abroad = ABROAD.map((slug) => cityBySlug(slug)).filter((c): c is City => c !== undefined);
  return [...ghats, ...abroad]
    .map((c) => morningAt(c, occasion, resolved, lang))
    .filter((m): m is Morning => m !== null);
}

export interface UsualFlow {
  readonly slug: WaterSlug;
  readonly river: string;
  readonly place: string;
  readonly normal: SeasonalNormal;
}

/** The usual flow for the week of the occasion's date, at each of its waters. */
export function flowFor(occasion: Occasion, resolved: ResolvedDate | undefined, lang: Lang): readonly UsualFlow[] {
  if (!resolved) return [];
  return occasion.ghats
    .map((g) => GHAT_BY_ID[g.id])
    .filter((g) => g !== undefined)
    .map((g) => ({
      slug: g.id,
      river: g.river[lang],
      place: `${g.ghat[lang]}, ${g.city[lang]}`,
      normal: seasonalNormal(g.id, resolved.date),
    }));
}

/** A discharge at the precision its size deserves: 813, 4.5, 0.44. */
export function sayFlow(v: number, lang: Lang): string {
  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  const digits = v >= 10 ? 0 : v >= 1 ? 1 : 2;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(
    v >= 100 ? Math.round(v) : v,
  );
}
