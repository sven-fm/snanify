import { CITIES, greatCircleKm, type City, type Lang } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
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

/** The place a city picked from the search makes. */
export function placeFromCity(city: City, lang: Lang): NonNullable<Profile["place"]> {
  return { lat: city.lat, lon: city.lon, label: city.name[lang], source: "city", citySlug: city.slug };
}
