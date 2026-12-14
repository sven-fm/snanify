import type { Lang } from "@/lib/locales";

/* The Sound switch in Settings: the river under the sitting and the bell that marks its moments. */

type SittingSoundCopy = {
  /** The switch's name, and its label for a screen reader. */
  title: string;
  /** The line under it. */
  line: string;
};

export const SITTING_SOUND = {
  en: {
    title: "Sound",
    line: "The river under your sitting, and a bell at the start, the sankalp and the mark.",
  },
  hi: {
    title: "ध्वनि",
    line: "स्नान के साथ नदी की ध्वनि, और आरंभ, संकल्प और चिह्न पर घंटी।",
  },
} satisfies Record<Lang, SittingSoundCopy>;
