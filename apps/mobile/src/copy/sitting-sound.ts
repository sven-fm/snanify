import type { Lang } from "@/shared/app";

/* The Sound switch in Settings: the bell that marks the sitting's moments. */

type SittingSoundCopy = {
  /** The switch's name, and its label for a screen reader. */
  title: string;
  /** The line under it. */
  line: string;
};

export const SITTING_SOUND = {
  en: {
    title: "Sound",
    line: "A bell at the start, the sankalp and the mark.",
  },
  hi: {
    title: "ध्वनि",
    line: "स्नान के आरंभ, संकल्प और चिह्न पर घंटी बजती है।",
  },
} satisfies Record<Lang, SittingSoundCopy>;
