import { CITIES, type City, type Lang } from "@/shared/app";

/** At most this many results under the field. */
const MAX_RESULTS = 8;

/** Lower case, Latin accents dropped, the nukta dropped: "Montréal" and "montreal" meet. */
function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-़ͯ]/g, "")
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
