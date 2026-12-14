import type { City } from "@/content/cities";
import type { GhatId } from "@/content/muhurat";
import { cityDay } from "@/lib/city-day";
import type { Lang } from "@/lib/locales";
import {
  AYANAMSAS,
  moonEvents,
  readNakshatra,
  readPhase,
  readTithi,
  type BoundaryState,
  type Paksha,
  type PhaseName,
} from "@/lib/sky";
import { datedOccasions } from "./dates";
import { localDay } from "./day";
import { atLocal, byWeight, listsWater, type Place } from "./reminders";

/* The day's panchang at the person's own place, on their own clock. Every value
   is the site's own sky code (src/lib/sky.ts and src/lib/city-day.ts) at the
   person's coordinates: sunrise, sunset and Brahma muhurat from `cityDay`, and
   the tithi, the nakshatra and the moon's phase read at that sunrise, which is
   the udaya rule the rest of the almanac keeps. Moonrise and moonset are the
   ones that fall on the day itself. A day where the sun stays down reads the
   sky at local noon, and its sunrise, sunset and Brahma muhurat stay empty. */

type Names = Record<Lang, string>;

export type DayPanchang = {
  /** The civil day at the person's place, "2026-12-13". */
  day: string;
  /** The instant the tithi, nakshatra and phase are read at: sunrise, or local noon. */
  readAt: Date;
  sunrise: Date | null;
  sunset: Date | null;
  brahma: { start: Date; end: Date } | null;
  tithi: {
    name: Names;
    paksha: Paksha;
    /** 1 to 15 within the paksha. */
    number: number;
    /** When this tithi gives way to the next, as the library computes it. */
    endsAt: Date | null;
  };
  nakshatra: {
    name: Names;
    pada: 1 | 2 | 3 | 4;
    /** The library's edge state under the three ayanamsas. */
    boundary: BoundaryState;
    /** What another ayanamsa names this moment, when it is contested. */
    other: { ayanamsa: Names; name: Names } | null;
    leavesAt: Date | null;
  };
  moonrise: Date | null;
  moonset: Date | null;
  moon: { phase: PhaseName; illumination: number; waxing: boolean };
};

export type PanchangInput = { place: Place; timeZone: string; day: string };

function here(place: Place, zone: string): City {
  return {
    slug: "here",
    name: { en: "", hi: "" },
    countryCode: "",
    country: { en: "", hi: "" },
    zone: zone as City["zone"],
    lat: place.lat,
    lon: place.lon,
  };
}

const at = (iso: string | null): Date | null => (iso ? new Date(iso) : null);

/** The panchang for one civil day at the person's place. */
export function panchangFor({ place, timeZone, day }: PanchangInput): DayPanchang {
  const city = cityDay(here(place, timeZone), atLocal(day, 12, 0, timeZone));
  const sun = city && city.date === day ? city : null;
  const readAt = sun ? sun.sunrise : atLocal(day, 12, 0, timeZone);

  const tithi = sun ? sun.tithi : readTithi(readAt);
  const nak = readNakshatra(readAt);
  const phase = readPhase(readAt);
  const other = nak.boundary === "contested" && nak.alsoNamed[0] ? nak.alsoNamed[0] : null;

  const moon = moonEvents(atLocal(day, 0, 0, timeZone), { lat: place.lat, lon: place.lon, elevationM: 0 });
  const onDay = (iso: string | null) => {
    const t = at(iso);
    return t && localDay(t, timeZone) === day ? t : null;
  };

  return {
    day,
    readAt,
    sunrise: sun ? sun.sunrise : null,
    sunset: sun ? sun.sunset : null,
    brahma: sun ? { start: sun.brahma.start, end: sun.brahma.end } : null,
    tithi: { name: { ...tithi.name }, paksha: tithi.paksha, number: tithi.numberInPaksha, endsAt: at(tithi.endsAt) },
    nakshatra: {
      name: { ...nak.nakshatra.name },
      pada: nak.pada,
      boundary: nak.boundary,
      other: other ? { ayanamsa: { ...AYANAMSAS[other.ayanamsa].name }, name: { ...other.nakshatra.name } } : null,
      leavesAt: at(nak.leavesAt),
    },
    moonrise: moon.status === "computed" ? onDay(moon.rise) : null,
    moonset: moon.status === "computed" ? onDay(moon.set) : null,
    moon: { phase: phase.name, illumination: phase.illumination, waxing: tithi.paksha === "shukla" },
  };
}

/* A day's reading is the same all day, so the Snan tab's card and the Panchang
   screen share it: the screen opens on today already worked out. */
const KEPT = 16;
const kept = new Map<string, DayPanchang>();

export function panchangKey({ place, timeZone, day }: PanchangInput): string {
  return [place.lat, place.lon, timeZone, day].join("|");
}

/** `panchangFor`, kept for the session. */
export function panchangKept(input: PanchangInput): DayPanchang {
  const key = panchangKey(input);
  const hit = kept.get(key);
  if (hit) return hit;
  const value = panchangFor(input);
  kept.set(key, value);
  if (kept.size > KEPT) kept.delete(kept.keys().next().value as string);
  return value;
}

/** The occasion the person's water keeps on a local day, in both editions, or null. A span counts on each of its days. */
export function occasionOn(water: GhatId, day: string, now: Date): Names | null {
  const hits = datedOccasions(water, now)
    .filter((d) => listsWater(d.occasion, water))
    .filter((d) => (d.resolved.kind === "span" && d.resolved.to ? d.resolved.date <= day && day <= d.resolved.to : d.resolved.date === day))
    .sort(byWeight);
  return hits[0] ? { ...hits[0].occasion.name } : null;
}

/** Today and the next six days at the person's place, as civil days. */
export function weekFrom(now: Date, timeZone: string): string[] {
  const today = localDay(now, timeZone);
  const [y, m, d] = today.split("-").map(Number);
  return Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(y, m - 1, d + i, 12)).toISOString().slice(0, 10));
}
