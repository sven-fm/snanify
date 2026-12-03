import { CITIES, greatCircleKm, type City, type Lang } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { cityLabel } from "~/place/search";
import type { Profile } from "~/store/profile";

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
