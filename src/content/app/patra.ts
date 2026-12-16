import type { Lang } from "@/lib/locales";

/* The words on the Sankalp Patra as the phone draws it: the website's own
   (src/lib/patra-image.ts), with commas where the website's sheet sets a
   middle dot. The river's state, its plain sentence, the rank (rankWords) and the
   morning badge come from the shared content (src/content/flow.ts) and
   src/content/app/snan.ts. */

type PatraCopy = {
  title: string;
  /** "at the {river}{rest}": the river is set in sindoor, so it travels apart. */
  before: string;
  /** What follows the river before the ghat and the city. */
  after: string;
  /** The full stop after the state. */
  stop: string;
  /** Beside the gauge when the sheet stands on the seasonal median. */
  median: string;
  /** The figure when it was not the morning's own: "{flow}" and the day it is for. */
  dated: string;
  /** "11,650 km away". */
  distance: string;
  /** After India's clock in the foot. */
  ist: string;
};

export const PATRA = {
  en: {
    title: "Sankalp Patra",
    before: "at the ",
    after: "",
    stop: ".",
    median: "Seasonal median, 1997 to 2025",
    dated: "{flow}, figure for {date}",
    distance: "{km} km away",
    ist: "IST",
  },
  hi: {
    title: "संकल्प पत्र",
    before: "",
    after: " के तट पर",
    stop: "।",
    median: "1997 से 2025 का सामान्य स्तर",
    dated: "{flow}, {date} का आँकड़ा",
    distance: "{km} कि.मी. दूर",
    ist: "IST",
  },
} satisfies Record<Lang, PatraCopy>;
