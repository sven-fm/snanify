import { shortDate } from "@/content/app/snan";
import { flowContent } from "@/content/flow";
import type { AppWater } from "@/lib/app-rivers";
import type { RiverReading } from "@/lib/local/reading";
import type { Lang } from "@/lib/locales";
import { ordinal } from "@/lib/ordinal";

/* The Rivers tab and a river's screen. The state words and the figure line come
   from snan.ts (readingWords), the site's own flow words; this file holds only
   what these two screens add. `{river}`, `{date}` and `{n}` are filled at render. */

type RiversCopy = {
  title: string;
  /** Over the list while the figures are today's. */
  live: string;
  /** Over the list when the phone holds only the last figures it kept. */
  kept: string;
  yours: string;
  back: string;
  /**
   * The data's source, at the foot of the Rivers tab and a river's screen,
   * as the site's /live and /rivers name it. Never in the sitting or on the Patra.
   */
  source: string;
  river: {
    sunrise: string;
    next: string;
    flowToday: string;
    flowOn: string;
    flowUsual: string;
    since: string;
    percentile: string;
    traditions: string;
    /** Over a water's caution, the site's own label. */
    caution: string;
    sit: string;
    /** The spark's label for its end, where the series stops. */
    today: string;
    /** Over the spark, once it holds a month of days. */
    lastMonth: string;
  };
};

export const RIVERS_COPY = {
  en: {
    title: "Six rivers",
    live: "How full each river is today, for this time of year",
    kept: "The last figures kept on this phone",
    yours: "Your river",
    back: "Six rivers",
    source: "Modelled river discharge: Copernicus Emergency Management Service, GloFAS flood model, served by Open-Meteo, CC BY 4.0.",
    river: {
      sunrise: "Sunrise",
      next: "Next occasion",
      flowToday: "Flow today",
      flowOn: "Flow on {date}",
      flowUsual: "Usual flow this week",
      since: "Since 1997",
      percentile: "{n} percentile",
      traditions: "Traditions",
      caution: "Before you choose this river",
      sit: "Sit with the {river}",
      today: "today",
      lastMonth: "Last month",
    },
  },
  hi: {
    title: "छह नदियाँ",
    live: "आज हर नदी कितनी भरी है, इस मौसम के हिसाब से",
    kept: "इस फ़ोन में रखे पिछले आँकड़े",
    yours: "आपकी नदी",
    back: "छह नदियाँ",
    source: "मॉडल किया हुआ नदी-प्रवाह: Copernicus Emergency Management Service, GloFAS बाढ़-मॉडल, Open-Meteo के माध्यम से, CC BY 4.0.",
    river: {
      sunrise: "सूर्योदय",
      next: "अगला अवसर",
      flowToday: "आज का बहाव",
      flowOn: "{date} का बहाव",
      flowUsual: "इस सप्ताह का सामान्य बहाव",
      since: "1997 से",
      percentile: "प्रतिशतक {n}",
      traditions: "परंपराएँ",
      caution: "यह नदी चुनने से पहले",
      sit: "{river} के साथ बैठिए",
      today: "आज",
      lastMonth: "पिछला महीना",
    },
  },
} satisfies Record<Lang, RiversCopy>;

/** The short state word on a row: "Usual", "Thin". A seasonal median says so and claims nothing about today. */
export function rowWord(reading: AppWater["reading"], lang: Lang): string {
  const words = flowContent[lang];
  return reading.kind === "normal" ? words.stateMedian : words.word[reading.band];
}

/** "86th percentile" / "प्रतिशतक 86": Hindi puts the bare number after the noun, as the Gauge does. */
export function percentileWords(percentile: number, lang: Lang): string {
  const n = Math.round(percentile);
  return RIVERS_COPY[lang].river.percentile.replace("{n}", lang === "hi" ? String(n) : ordinal(n, "en"));
}

/** The label over the flow cell: today's, a kept day's, or the week's usual. */
export function flowLabel(reading: AppWater["reading"], offline: boolean, lang: Lang): string {
  const c = RIVERS_COPY[lang].river;
  if (reading.kind === "normal") return c.flowUsual;
  return offline ? c.flowOn.replace("{date}", shortDate(reading.modelledFor, lang)) : c.flowToday;
}

/**
 * A water's state as a choice in setup shows it: today's word, with the dot,
 * while the feed holds today's figure; the word alone when the feed's figure is
 * stale; else the usual-flow line, which claims nothing about today.
 */
export function waterWord(found: RiverReading, lang: Lang): { text: string; today: boolean } {
  const words = flowContent[lang];
  if (found.offline || found.reading.kind === "normal") return { text: words.stateMedian, today: false };
  // A stale figure is the feed's last, not today's: its word, without the dot.
  return { text: words.word[found.reading.band], today: !found.reading.stale };
}
