import { flowContent, ordinal, nthMorning, todayContent, type FlowBand, type Lang } from "@/shared/app";
import type { AppWater } from "@/lib/app-rivers";

/* The Snan tab, the sitting and the settings. The sitting speaks the website's
   own lines (src/content/today.ts, read here as `todayContent`); this file holds
   only what the app adds. `{river}` is filled at render and set in sindoor. */

type SnanCopy = {
  tab: {
    /** After noon the headline drops "this morning". */
    afternoon: string;
    begin: string;
    edit: string;
    settings: string;
    /** Over the next-muhurat card. */
    comingUp: string;
    /** Once today's snan is done: the headline, the second press as a link, and the share press again. */
    done: string;
    sitAgain: string;
    shareAgain: string;
  };
  /** After the figure when the phone shows the last figure it kept. */
  asOf: string;
  /** The figure and its rank. The site's line, except that Hindi puts the bare number after the noun. */
  proof: string;
  share: string;
  settings: {
    title: string;
    /** The appearance block: its label and three choices, the first following the phone. */
    appearance: string;
    followPhoneScheme: string;
    day: string;
    night: string;
    language: string;
    followPhone: string;
    sheet: string;
    editSheet: string;
    reminders: string;
    remindersLink: string;
    privacy: string;
    back: string;
  };
  save: string;
};

export const SNAN = {
  en: {
    tab: {
      afternoon: "Your {river}, today.",
      begin: "Begin your snan",
      edit: "Edit your sheet",
      settings: "Settings",
      comingUp: "Coming up for your {river}",
      done: "Your {river} snan is done.",
      sitAgain: "Sit again",
      shareAgain: "Share again",
    },
    asOf: "figure for {date}",
    proof: "{flow}, {n} percentile since 1997",
    share: "Share now",
    settings: {
      title: "Settings",
      appearance: "Appearance",
      followPhoneScheme: "Follow the phone",
      day: "Day",
      night: "Night",
      language: "Language",
      followPhone: "Follow the phone",
      sheet: "Your sheet",
      editSheet: "Edit your sheet",
      reminders: "Reminders",
      remindersLink: "Set your reminders",
      privacy: "Privacy",
      back: "Back",
    },
    save: "Save",
  },
  hi: {
    tab: {
      afternoon: "{river} के साथ, आज।",
      begin: "अपना स्नान शुरू कीजिए",
      edit: "अपना पत्र बदलिए",
      settings: "सेटिंग्स",
      comingUp: "{river} के लिए अगला मुहूर्त",
      done: "आज का {river} स्नान हो गया।",
      sitAgain: "फिर से बैठिए",
      shareAgain: "फिर से साझा कीजिए",
    },
    asOf: "{date} का आँकड़ा",
    proof: "{flow}, 1997 से प्रतिशतक {n}",
    share: "अभी साझा कीजिए",
    settings: {
      title: "सेटिंग्स",
      appearance: "दिखावट",
      followPhoneScheme: "फ़ोन के अनुसार",
      day: "दिन",
      night: "रात",
      language: "भाषा",
      followPhone: "फ़ोन की भाषा",
      sheet: "आपका पत्र",
      editSheet: "अपना पत्र बदलिए",
      reminders: "रिमाइंडर",
      remindersLink: "अपने रिमाइंडर चुनिए",
      privacy: "गोपनीयता",
      back: "वापस",
    },
    save: "सहेजिए",
  },
} satisfies Record<Lang, SnanCopy>;

/** The sitting's lines, the website's own. */
export function sittingCopy(lang: Lang) {
  return todayContent[lang];
}

/** Whole numbers the Indian way, as the website prints its figures. */
const NUMBER = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** "797 m³/s". */
export function flowFigure(cumecs: number): string {
  return `${NUMBER.format(cumecs)} m³/s`;
}

/** "11,402 km from you" / "आपसे 11,402 कि.मी. दूर". */
export function distanceLine(km: number, lang: Lang): string {
  return todayContent[lang].reading.distance.replace("{km}", NUMBER.format(Math.round(km)));
}

/** "7th morning" / "सातवीं सुबह", as on the website's seal. */
export function morningWords(n: number, lang: Lang): string {
  return lang === "hi" ? `${nthMorning(n, "hi")} सुबह` : `${ordinal(n, "en")} morning`;
}

/** The headline: "Your {river}, this morning." until noon, then "Your {river}, today." */
export function headline(lang: Lang, hour: number): string {
  return hour < 12 ? todayContent[lang].begin.ready : SNAN[lang].tab.afternoon;
}

export type ReadingWords = {
  /** The state word: "Running full", or the usual-flow words on a seasonal median. */
  state: string;
  /** One plain sentence about the river at its city. */
  sentence: string;
  /** "797 m³/s, 86th percentile since 1997", or the usual-flow figure. */
  figure: string;
  /** The band for the gauge and the river's swell; null on a seasonal median. */
  band: FlowBand | null;
  /** The percentile for the gauge's dot; null on a seasonal median, so no dot. */
  percentile: number | null;
};

/**
 * How the river is running, in words, from a reading. A "normal" reading is the
 * usual flow for the week: it says so, carries no band and no percentile, and
 * never reads as today's figure.
 */
export function readingWords(
  reading: AppWater["reading"],
  names: { river: string; city: string },
  lang: Lang,
  offline: boolean,
): ReadingWords {
  const words = flowContent[lang];
  const fill = (s: string) => s.replace("{river}", names.river).replace("{city}", names.city);
  if (reading.kind === "normal") {
    return {
      state: words.stateMedian,
      sentence: fill(words.lineMedian),
      figure: words.figureMedian.replace("{flow}", flowFigure(reading.cumecs)),
      band: null,
      percentile: null,
    };
  }
  const n = Math.round(reading.percentile);
  const rank = lang === "hi" ? String(n) : ordinal(n, "en");
  // "{flow}, {n} percentile since 1997"; the Hindi rank reads "प्रतिशतक {n}", as the Gauge says it.
  const figure = SNAN[lang].proof.replace("{flow}", flowFigure(reading.cumecs)).replace("{n}", rank);
  const kept = offline ? `, ${SNAN[lang].asOf.replace("{date}", shortDate(reading.modelledFor, lang))}` : "";
  return {
    state: words.state[reading.band],
    sentence: fill(words.line[reading.band]),
    figure: figure + kept,
    band: reading.band,
    percentile: reading.percentile,
  };
}

/** "27 Oct" from "2026-10-27", read as a civil date. */
export function shortDate(civil: string, lang: Lang): string {
  const at = new Date(`${civil}T12:00:00Z`);
  if (Number.isNaN(at.getTime())) return civil;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(at);
}
