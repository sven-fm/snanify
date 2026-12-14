import { BREATH } from "@/lib/sitting-plan";
import type { Phase } from "@/lib/sitting-machine";
import type { FlowBand } from "@/lib/riverdata";

/* What the sitting sounds like and how it feels in the hand, as plain data.
   The phone plays it with expo-audio and expo-haptics
   (apps/mobile/src/sitting/sound.ts, riverSound.ts, useSitting.ts and
   Breath.tsx); the browser with Web Audio and the Vibration API. */

/* --- the bell and the soft tone ------------------------------------------- */

/** The sitting's two sounds: the bell, and a softer, shorter one for the stillness. */
export type Tone = "bell" | "soft";

/** The soft tone sits under the bell. */
export const TONE_VOLUME: Record<Tone, number> = { bell: 1, soft: 0.55 };

/** One sound at a moment of the sitting, `after` milliseconds from it. */
export type Cue = { tone: Tone; after: number };

/** The soft tone opens the stillness once the sankalp's bell has fallen away. */
const STILL_OPENS_MS = 3000;
/** The mark's bell follows the stillness's closing tone. */
const MARK_FOLLOWS_MS = 1500;

/**
 * What sounds as the sitting moves from one part to the next. The reading
 * begins on the bell, the filled sankalp rings it, the stillness opens and
 * closes on the soft tone, and the mark rings it once more. A part left with
 * Next is the same change, so it sounds the same.
 */
export function cuesFor(from: Phase, to: Phase): Cue[] {
  if (from === "ready" && to === "reading") return [{ tone: "bell", after: 0 }];
  if (from === "hold" && to === "stillness") return [{ tone: "bell", after: 0 }, { tone: "soft", after: STILL_OPENS_MS }];
  if (from === "stillness" && to === "mark") return [{ tone: "soft", after: 0 }, { tone: "bell", after: MARK_FOLLOWS_MS }];
  return [];
}

/* --- the river under the sitting ------------------------------------------ */

/** The bed's volume for the day's flow; `usual` when the day has no band. */
const USUAL = 0.32;
const LEVEL: Record<FlowBand, number> = { slack: 0.2, low: 0.26, usual: USUAL, full: 0.4, spate: 0.5 };

/** How loud the river plays for the day's band: a slack river quieter, a river in spate fuller. */
export function riverLevel(band: FlowBand | null | undefined): number {
  return (band && LEVEL[band]) || USUAL;
}

/* --- the hand --------------------------------------------------------------- */

/** A touch's weight, lightest first. Each platform maps it to its own impact. */
export type TouchWeight = "soft" | "light" | "medium" | "heavy";

/** The tick for the `held`th unbroken second of the hold: it firms as the ink fills. */
export function holdWeight(held: number): TouchWeight {
  if (held <= 3) return "soft";
  if (held <= 7) return "light";
  return "medium";
}

const CYCLE = BREATH.in + BREATH.out;

/**
 * What the hand feels on the second `into` of the breath: the rise ticks every
 * second and firms, the top is the firmest, the fall ticks every other second
 * and fades.
 */
export function breathWeight(into: number): TouchWeight | null {
  const at = ((into % CYCLE) + CYCLE) % CYCLE;
  if (at < BREATH.in) return at < BREATH.in / 2 ? "soft" : "light";
  const down = at - BREATH.in;
  if (down === 0) return "medium";
  if (down % 2 !== 0) return null;
  return down < BREATH.out / 2 + 1 ? "light" : "soft";
}
