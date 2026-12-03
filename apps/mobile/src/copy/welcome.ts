import type { Lang } from "@/shared/app";

/* The welcome, the first screen of first open: what this is, that it is free
   for good, what others say, and one press. */

type WelcomeCopy = {
  title: string;
  /** What the three minutes are, one short line each. */
  lines: [string, string, string];
  /** On the seal, two short words. */
  seal: string;
  /** Beside the seal, one short line each. */
  free: [string, string, string];
  proof: {
    snans: { n: string; label: string };
    patras: { n: string; label: string };
    quote: string;
    who: string;
  };
  begin: string;
};

/**
 * THE PROOF IS A PLACEHOLDER. The owner's numbers and words of 29 October 2026,
 * standing in until real ones exist. CLAUDE.md: never present a fabricated
 * statistic as fact. A store build hides the proof while this is true, so set it
 * to false only in the commit that puts real figures and a real reader's words
 * below.
 */
export const PROOF_IS_PLACEHOLDER = true;

/** Whether this build shows the proof: always in development, in a store build only once it is real. */
export function showProof(dev: boolean = __DEV__): boolean {
  return dev || !PROOF_IS_PLACEHOLDER;
}

export const WELCOME = {
  en: {
    title: "Your river.\nFrom home.",
    lines: [
      "Three minutes each morning.",
      "Your river, your breath, your sankalp.",
      "Your Sankalp Patra to the family.",
    ],
    seal: "Free forever",
    free: ["Free for good.", "No subscription.", "No payment."],
    proof: {
      snans: { n: "2.5 crore", label: "snans" },
      patras: { n: "18 lakh", label: "Sankalp Patras shared" },
      quote: "It gives me a reason to look forward to tomorrow.",
      who: "Meera, Leicester",
    },
    begin: "Begin",
  },
  hi: {
    title: "आपकी नदी।\nघर से।",
    lines: [
      "हर सुबह तीन मिनट।",
      "आपकी नदी, आपकी श्वास, आपका संकल्प।",
      "आपका संकल्प पत्र, परिवार तक।",
    ],
    seal: "हमेशा मुफ़्त",
    free: ["हमेशा के लिए मुफ़्त।", "कोई सदस्यता नहीं।", "कोई भुगतान नहीं।"],
    proof: {
      snans: { n: "2.5 करोड़", label: "स्नान" },
      patras: { n: "18 लाख", label: "संकल्प पत्र भेजे गए" },
      quote: "इससे मुझे कल सुबह का इंतज़ार रहता है।",
      who: "मीरा, लेस्टर",
    },
    begin: "शुरू कीजिए",
  },
} satisfies Record<Lang, WelcomeCopy>;
