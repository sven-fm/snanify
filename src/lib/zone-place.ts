import { CITIES } from "@/content/cities";
import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   A time zone as a reader says it.

   The browser hands over an IANA name, "America/Toronto" or
   "America/Argentina/Buenos_Aires". That is a database key, and printed on a
   sheet it reads like one. People say "six in the morning in Toronto", so the
   sheet, the setup form and the printable all print the place: the last
   segment of the key, with its underscores as spaces.

   On a sheet the place stays in Latin letters in both editions: it is the
   city's own name as the reader's phone writes it. A line on a screen says it
   in Hindi where our own table of cities holds the name (बर्लिन, टोरंटो, कुवैत);
   a zone outside the table keeps its Latin name, since a transliteration of
   every zone in the database would be a guess for most of them.
   --------------------------------------------------------------------------- */

const SPECIAL: Record<string, string> = {
  "Asia/Kolkata": "India",
  "Asia/Calcutta": "India",
  UTC: "UTC",
  "Etc/UTC": "UTC",
  "Etc/GMT": "GMT",
};

const SPECIAL_HI: Record<string, string> = { India: "भारत" };

/** "America/New_York" -> "New York". With `lang`, the Hindi name where the cities table has it: "न्यूयॉर्क". */
export function zonePlace(tz: string, lang: Lang = "en"): string {
  const place = SPECIAL[tz] ?? (tz.split("/").pop() ?? tz).replace(/_/g, " ");
  if (lang === "en") return place;
  if (SPECIAL_HI[place]) return SPECIAL_HI[place];
  const inZone = CITIES.filter((c) => c.zone === tz);
  // A zone is named for a city ("Europe/Berlin") or for a country ("Asia/Kuwait").
  return inZone.find((c) => c.name.en === place)?.name[lang] ?? inZone.find((c) => c.country.en === place)?.country[lang] ?? place;
}

/** "6:12 AM in Toronto", or "Toronto में सुबह 6:12" in the Hindi edition. */
export function timeAtPlace(time: string, tz: string, lang: Lang): string {
  const place = zonePlace(tz);
  return lang === "hi" ? `${place} में ${time}` : `${time} in ${place}`;
}
