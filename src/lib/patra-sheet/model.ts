import { PATRA } from "@/content/app/patra";
import { flowFigure, morningWords, shortDate } from "@/content/app/snan";
import { flowContent, rankWords } from "@/content/flow";
import type { GhatId } from "@/content/muhurat";
import { PRAYER_BY_ID } from "@/content/prayers";
import { getGhat } from "@/content/rivers";
import { sayClockAt } from "@/lib/clock";
import { greatCircleKm } from "@/lib/distance";
import { LIMITS } from "@/lib/limits";
import type { PatraEntry } from "@/lib/local/patras";
import type { Profile } from "@/lib/local/profile";
import type { Lang } from "@/lib/locales";
import { GAUGE_BY_SLUG } from "@/lib/riverdata";
import { timeAtPlace } from "@/lib/zone-place";

/* ---------------------------------------------------------------------------
   One morning, as the words and numbers on its Sankalp Patra.

   The phone's counterpart of the website's PatraView (src/lib/patra-view.ts):
   everything the canvas prints, already in the edition, and nothing it does
   not. THE SANKALP IS NEVER HERE: the input profile holds it, and no field of
   the model is built from it, so no drawing of the model can print it.

   The sheet is fixed by the morning: its date, clocks, reading and badge come
   from the entry, so drawing it again tomorrow draws the same sheet (`now`
   is accepted and never read for that reason). The names, the prayer and the
   photograph are the person's current ones.
   --------------------------------------------------------------------------- */

export type PatraModel = {
  lang: Lang;
  /** "Sankalp Patra", in sindoor. */
  header: string;
  /** "15 October 2026, Chaturdashi", at the header's right. */
  dateLine: string;
  /** As typed, one per line; the canvas sets them in capitals. */
  names: string[];
  /** The names' size in the mock's units: 21 for one or two, 17 for three, 14 for four or five. */
  nameSize: 21 | 17 | 14;
  /** "at the ", "Ganga", ", Har Ki Pauri, Haridwar": the river is set in sindoor. */
  place: { before: string; river: string; rest: string };
  /** The prayer's Devanagari lines, or none. */
  prayer: string[];
  /** "High today.", or the seasonal median's words. */
  state: string;
  /** The plain sentence under the state, only for a modelled figure. */
  sentence: string | null;
  /** "797 m³/s", only for a modelled figure; dated when it was not the morning's own. */
  figure: string | null;
  /** Beside the gauge: the rank of a modelled figure, or the median's label. */
  figureNote: string;
  /** The gauge's dot; null draws none. */
  percentile: number | null;
  /** "7th morning", from the second morning on. */
  badge: string | null;
  footer: { local: string; ist: string; km: string | null; site: "snanify.com" };
  photoUri: string | null;
  ghatPlate: GhatId;
  /** Hex; the closing river is drawn from its first eight digits. */
  riverSeed: string;
};

const NUMBER = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function dateIn(at: Date, timeZone: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(at);
}

/** "6:12 AM", "सुबह 6:12": the one clock of src/lib/clock.ts, so the sheet and the screens agree. */
function timeIn(at: Date, timeZone: string, lang: Lang): string {
  return sayClockAt(at, timeZone, lang);
}

/** FNV-1a, 32 bits, as eight hex digits: the same facts always draw the same river. */
function seedOf(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function patraModel(input: { entry: PatraEntry; profile: Profile; lang: Lang; now: Date }): PatraModel {
  const { entry, profile, lang } = input;
  const copy = PATRA[lang];
  const flow = flowContent[lang];
  const ghat = getGhat(entry.water);
  const at = new Date(entry.madeAt);
  const reading = entry.reading;
  const modelled = reading.kind === "modelled";

  const names = profile.names
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .slice(0, LIMITS.maxNames);

  const km = profile.place
    ? greatCircleKm([profile.place.lat, profile.place.lon], GAUGE_BY_SLUG[entry.water].ghat)
    : null;

  return {
    lang,
    header: copy.title,
    dateLine: `${dateIn(at, entry.timeZone, lang)}, ${entry.tithi[lang]}`,
    names,
    nameSize: names.length <= 2 ? 21 : names.length === 3 ? 17 : 14,
    place: {
      before: copy.before,
      river: ghat ? ghat.river[lang] : entry.water,
      rest: ghat ? `${copy.after}, ${ghat.ghat[lang]}, ${ghat.city[lang]}` : copy.after,
    },
    prayer: profile.prayerId ? [...(PRAYER_BY_ID[profile.prayerId]?.devanagari ?? [])] : [],
    state: `${modelled ? flow.state[reading.band] : flow.stateMedian}${copy.stop}`,
    sentence: modelled ? flow.plain[reading.band] : null,
    figure: !modelled
      ? null
      : reading.stale
        ? copy.dated.replace("{flow}", flowFigure(reading.cumecs)).replace("{date}", shortDate(reading.modelledFor, lang))
        : flowFigure(reading.cumecs),
    /* The rank in its narrow form: the plain sentence above the gauge already
       says "for this time of year", so the note beside it stays as short as
       the gauge needs. */
    figureNote: modelled ? rankWords(reading.percentile, lang, "cell") : copy.median,
    percentile: modelled ? reading.percentile : null,
    badge: entry.morningNo >= 2 ? morningWords(entry.morningNo, lang) : null,
    footer: {
      local: timeAtPlace(timeIn(at, entry.timeZone, lang), entry.timeZone, lang),
      ist: `${timeIn(at, "Asia/Kolkata", lang)} ${copy.ist}`,
      km: km === null ? null : copy.distance.replace("{km}", NUMBER.format(Math.round(km))),
      site: "snanify.com",
    },
    photoUri: profile.photoUri,
    ghatPlate: entry.water,
    riverSeed: seedOf(
      [entry.day, entry.water, reading.cumecs, modelled ? reading.percentile : "normal"].join("|"),
    ),
  };
}
