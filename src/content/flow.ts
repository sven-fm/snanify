import type { Lang } from "@/lib/locales";
import type { FlowBand } from "@/lib/riverdata";

/* ---------------------------------------------------------------------------
   How a river is running, in words, before it is a number.

   THE WORD LEADS AND THE FIGURE PROVES IT. A reader at six in the morning
   understands "the Ganga is high this morning" at once; "797 m³/s, higher
   than on 86% of days this time of year" is the evidence for that sentence,
   printed right under it for
   anyone who wants to check. Every surface that shows a river figure (the
   landing line and card, the reading in the sitting, the sheet, the specimen,
   /live and the reminder) takes its words from here, so one morning reads the
   same everywhere.

   The bands are `bandFor()` in src/lib/riverdata.ts, cut at the 10th, 30th,
   70th and 90th percentile of that cell's own record for the same week of the
   year, 1997 to 2025. A word is therefore a fact about the published figure,
   never a guess about the water.

   The words are the plainest a reader anywhere would use for water: very
   low, low, usual, high, very high. Hindi says it the way it is said at
   home: "गंगा में आज पानी बहुत ज़्यादा है".
   --------------------------------------------------------------------------- */

const en = {
  /** The short form: a table cell, a dial label, the sheet's headline figure. */
  word: {
    slack: "Very low",
    low: "Low",
    usual: "Usual",
    full: "High",
    spate: "Very high",
  } satisfies Record<FlowBand, string>,
  /** The state as a phrase, for the reading and the sheet. */
  state: {
    slack: "Very low today",
    low: "Low today",
    usual: "Usual today",
    full: "High today",
    spate: "Very high today",
  } satisfies Record<FlowBand, string>,
  /** The state against the same time of year, one plain sentence under the gauge. */
  plain: {
    slack: "Much lower than usual for this time of year.",
    low: "Lower than usual for this time of year.",
    usual: "About as usual for this time of year.",
    full: "Higher than usual for this time of year.",
    spate: "Much higher than usual for this time of year.",
  } satisfies Record<FlowBand, string>,
  /** One sentence, {river} and {city} filled at render. */
  line: {
    slack: "The {river} at {city} is very low this morning.",
    low: "The {river} at {city} is low this morning.",
    usual: "The {river} at {city} is at its usual level this morning.",
    full: "The {river} at {city} is high this morning.",
    spate: "The {river} at {city} is very high this morning.",
  } satisfies Record<FlowBand, string>,
  /** When the feed is quiet the page shows the seasonal median and says so, claiming nothing about today. */
  lineMedian: "The {river} at {city}: today's figure is on its way. Here is its usual level for the season.",
  stateMedian: "Usual for the season",
  /** The figure row on a quiet feed: the state joins the flow mid-sentence, so lower case. */
  figureMedian: "{flow}, usual for the season",
  /** The proof under the word: "797 m³/s, higher than on 86% of days this time of year". */
  proof: "{flow}, {rank}",
  /**
   * The rank in words, from `rankWords`. {n} is a whole percent. "Higher"
   * from the 50th percentile up, "lower" under it, so the number is always
   * the larger share and always true: the figure sits above (or below) that
   * share of the cell's daily values for the same three weeks of the year,
   * 1997 to 2025. At the outer knots (5 and 95) the value is capped, and
   * "higher than on 95%" still holds as a floor.
   */
  rank: {
    long: {
      higher: "Higher than on {n}% of days at this time of year since 1997",
      lower: "Lower than on {n}% of days at this time of year since 1997",
    },
    short: {
      higher: "higher than on {n}% of days this time of year",
      lower: "lower than on {n}% of days this time of year",
    },
    /** A value under a label that already says the window (`rankLabel`). */
    cell: {
      higher: "Higher than on {n}% of days",
      lower: "Lower than on {n}% of days",
    },
  },
  /** Over the `cell` form: the window the rank is drawn from. */
  rankLabel: "This time of year, since 1997",
  /** The window the rank is drawn from, said plainly. */
  forSeason: "for this week of the year",
};

const hi: typeof en = {
  word: {
    slack: "बहुत कम",
    low: "कम",
    usual: "सामान्य",
    full: "ज़्यादा",
    spate: "बहुत ज़्यादा",
  },
  state: {
    slack: "आज पानी बहुत कम",
    low: "आज पानी कम",
    usual: "आज पानी सामान्य",
    full: "आज पानी ज़्यादा",
    spate: "आज पानी बहुत ज़्यादा",
  },
  plain: {
    slack: "साल के इस समय के हिसाब से सामान्य से बहुत कम।",
    low: "साल के इस समय के हिसाब से सामान्य से कम।",
    usual: "साल के इस समय के हिसाब से लगभग सामान्य।",
    full: "साल के इस समय के हिसाब से सामान्य से ज़्यादा।",
    spate: "साल के इस समय के हिसाब से सामान्य से बहुत ज़्यादा।",
  },
  line: {
    slack: "{city} में आज सुबह {river} में पानी बहुत कम है।",
    low: "{city} में आज सुबह {river} में पानी कम है।",
    usual: "{city} में आज सुबह {river} में पानी अपने सामान्य स्तर पर है।",
    full: "{city} में आज सुबह {river} में पानी ज़्यादा है।",
    spate: "{city} में आज सुबह {river} में पानी बहुत ज़्यादा है।",
  },
  lineMedian: "{city} में {river}: आज का आँकड़ा आ रहा है। यह इस ऋतु का उनका सामान्य स्तर है।",
  stateMedian: "इस ऋतु का सामान्य स्तर",
  figureMedian: "{flow}, इस ऋतु का सामान्य स्तर",
  proof: "{flow}, {rank}",
  rank: {
    long: {
      higher: "1997 से अब तक, साल के इस समय के {n}% दिनों से ज़्यादा",
      lower: "1997 से अब तक, साल के इस समय के {n}% दिनों से कम",
    },
    short: {
      higher: "साल के इस समय के {n}% दिनों से ज़्यादा",
      lower: "साल के इस समय के {n}% दिनों से कम",
    },
    cell: {
      higher: "{n}% दिनों से ज़्यादा",
      lower: "{n}% दिनों से कम",
    },
  },
  rankLabel: "1997 से, साल के इस समय",
  forSeason: "वर्ष के इस सप्ताह के हिसाब से",
};

export const flowContent = { en, hi } satisfies Record<Lang, typeof en>;

/** "717 m³/s, usual for the season": the figure row when the feed is quiet. */
export function quietFigure(flow: string, lang: Lang): string {
  return flowContent[lang].figureMedian.replace("{flow}", flow);
}

/**
 * The rank of a modelled figure in plain words, the one place it is made.
 *
 * `percentile` is `Percentile.value` from src/lib/riverdata.ts: where today's
 * figure sits among the cell's daily values for the same three weeks of the
 * year, 1997 to 2025, capped at 5 and 95. From 50 up it reads "higher than on
 * {p}% of days"; under 50, "lower than on {100 - p}% of days". Both are true
 * statements about the record, and at a cap they hold as a floor.
 *
 * "long" leads a line ("Higher than on 95% of days at this time of year since
 * 1997"); "short" follows a figure mid-sentence ("higher than on 95% of days
 * this time of year"), for the sheet and the one-line state; "cell" sits under
 * `rankLabel` in a narrow grid ("Higher than on 95% of days").
 */
export function rankWords(percentile: number, lang: Lang, form: RankForm = "long"): string {
  const p = Math.min(100, Math.max(0, Math.round(percentile)));
  const higher = p >= 50;
  const r = flowContent[lang].rank[form];
  return (higher ? r.higher : r.lower).replace("{n}", String(higher ? p : 100 - p));
}

/** "long" leads a line, "short" follows a figure, "cell" sits under `rankLabel`. */
export type RankForm = "long" | "short" | "cell";

/** "797 m³/s, higher than on 86% of days this time of year": the figure and its rank, short form. */
export function rankedFigure(flow: string, percentile: number, lang: Lang): string {
  return flowContent[lang].proof.replace("{flow}", flow).replace("{rank}", rankWords(percentile, lang, "short"));
}

export type FlowCopy = typeof en;
export type { FlowBand };
