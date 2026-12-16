import { ONBOARDING } from "@/content/app/onboarding";
import { CITIES, type City } from "@/content/cities";
import { greatCircleKm } from "@/lib/distance";
import type { Lang } from "@/lib/locales";
import { zonePlace } from "@/lib/zone-place";
import type { Profile } from "./profile";

/* The person's place: the city search, and the place a pick or a GPS fix makes. */

/* --- the search ------------------------------------------------------------ */

/** At most this many results under the field. */
const MAX_RESULTS = 8;

/** Lower case, Latin accents dropped, the nukta dropped: "Montréal" and "montreal" meet. */
function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u093c]/g, "")
    .toLowerCase()
    .trim();
}

type Folded = { city: City; names: string[]; regions: string[] };

let folded: Folded[] | null = null;

/** The city list, folded once on the first search. */
function index(): Folded[] {
  folded ??= CITIES.map((city) => ({
    city,
    names: [fold(city.name.en), fold(city.name.hi)],
    regions: city.region ? [fold(city.region.en), fold(city.region.hi)] : [],
  }));
  return folded;
}

/**
 * The listed cities whose name starts with the query, in either script, the
 * phone's own script first; then the cities whose region starts with it. In
 * the list's own order inside each rank, so the larger communities come first.
 */
export function searchCities(query: string, lang: Lang): City[] {
  const q = fold(query);
  if (!q) return [];
  const own = lang === "hi" ? 1 : 0;
  const ranked: City[][] = [[], [], []];
  for (const f of index()) {
    if (f.names[own].startsWith(q)) ranked[0].push(f.city);
    else if (f.names[1 - own].startsWith(q)) ranked[1].push(f.city);
    else if (f.regions.some((r) => r.startsWith(q))) ranked[2].push(f.city);
  }
  return ranked.flat().slice(0, MAX_RESULTS);
}

/** A city as a result row reads it: the name, then the region or the country,
 *  unless the name already carries its region ("London, Ontario"). */
export function cityLabel(city: City, lang: Lang): string {
  const name = city.name[lang];
  if (name.includes(",")) return name;
  return [name, city.region?.[lang] ?? city.country[lang]].join(", ");
}

/* --- the nearest city ------------------------------------------------------ */

/** Within this, a fix takes the listed city's name. Beyond it, the fix is "Your location". */
const NAMED_WITHIN_KM = 75;

/** The listed city closest to a point, and how far it is. */
export function nearestCity(lat: number, lon: number): { city: City; km: number } {
  let best = { city: CITIES[0], km: Infinity };
  for (const city of CITIES) {
    const km = greatCircleKm([lat, lon], [city.lat, city.lon]);
    if (km < best.km) best = { city, km };
  }
  return best;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * The place a GPS fix makes. The coordinates are always the fix's own, so the
 * sky is right wherever the phone is; the listed city only lends its name.
 */
export function placeFromGps(lat: number, lon: number, lang: Lang = "en"): NonNullable<Profile["place"]> {
  const near = nearestCity(lat, lon);
  const at = { lat: round2(lat), lon: round2(lon), source: "gps" as const };
  return near.km <= NAMED_WITHIN_KM
    ? { ...at, label: near.city.name[lang], citySlug: near.city.slug }
    : { ...at, label: ONBOARDING[lang].place.yourLocation };
}

/**
 * The place as a backup carries it. A GPS place leaves the phone at one
 * decimal (about 11 km), so both stores read it as approximate; the phone
 * keeps its own two. A listed city is already its city's public point.
 */
export function backupPlace(place: Profile["place"]): Profile["place"] {
  if (!place || place.source !== "gps") return place;
  return { ...place, lat: round1(place.lat), lon: round1(place.lon) };
}

/** The place a city picked from the search makes. */
export function placeFromCity(city: City, lang: Lang): NonNullable<Profile["place"]> {
  return { lat: city.lat, lon: city.lon, label: city.name[lang], source: "city", citySlug: city.slug };
}

type Place = Profile["place"];

/** Whether a listed city is the chosen place: picked from the search, or a GPS fix that took its name. */
export function chosenCity(place: Place, city: City): boolean {
  return place?.citySlug === city.slug;
}

/**
 * The place's name in the language the app speaks now. A listed city is named
 * from the list; a far fix is "your location"; only a city the list has lost
 * falls back to the label kept at setup.
 */
export function placeLabel(place: NonNullable<Place>, lang: Lang): string {
  const city = place.citySlug ? CITIES.find((c) => c.slug === place.citySlug) : undefined;
  if (city) return city.name[lang];
  if (place.source === "gps") return ONBOARDING[lang].place.yourLocation;
  return place.label;
}

/**
 * The chosen place as the search field holds it once picked: a listed city as
 * its result row reads, a far fix as "Your location". The field is the one
 * place a choice shows.
 */
export function placeFieldText(place: NonNullable<Place>, lang: Lang): string {
  const city = place.citySlug ? CITIES.find((c) => c.slug === place.citySlug) : undefined;
  return city ? cityLabel(city, lang) : placeLabel(place, lang);
}

/* --- the clock the sky is said on -------------------------------------------- */

/** The wall clock of a zone at an instant, as one comparable string. */
function wallAt(at: Date, zone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(at);
  } catch {
    return "";
  }
}

export type SkyClock = {
  /** The zone every time on the screen is said in. */
  zone: string;
  /** The place those times are named for. */
  city: string;
  /** The phone keeps another clock than the chosen city: the phone's own place, as the zone names it. */
  awayIn: string | null;
};

/**
 * The clock the sky is said on. The sky is worked out at the chosen place, so
 * its times are that place's: a phone carried to another clock (Edison chosen,
 * the phone in Berlin) would otherwise say Edison's sunrise at one in the
 * afternoon. Where the two clocks read the same, and for a GPS fix far from
 * any listed city (it has only the phone's zone), the phone's clock stands.
 */
export function skyClock(place: Place, phoneZone: string, now: Date, lang: Lang): SkyClock {
  const city = place?.citySlug ? CITIES.find((c) => c.slug === place.citySlug) : undefined;
  const own = { zone: phoneZone, city: zonePlace(phoneZone, lang), awayIn: null };
  if (!place || !city) return own;
  const there = wallAt(now, city.zone);
  if (!there || there === wallAt(now, phoneZone)) return own;
  return { zone: city.zone, city: placeLabel(place, lang), awayIn: zonePlace(phoneZone, lang) };
}
