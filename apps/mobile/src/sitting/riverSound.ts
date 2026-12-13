import type { FlowBand, GhatId } from "@/shared/app";
import { AUDIO_MODE } from "~/sitting/sound";
import { useSettings } from "~/store/settings";

/* The river under the sitting: one bed of running water for each of the six
   waters, from the reading to the mark. The beds are field recordings in the
   public domain, cut by scripts/river-sound.sh; assets/sounds/SOURCES.md names
   each one. A bed runs three and a half minutes, longer than a sitting, so it
   plays through without a join, and it loops for a sankalp held late.

   IT SITS UNDER THE BELL, AND FOLLOWS THE DAY'S FLOW. A slack river is quieter
   and a river in spate fuller (`LEVEL`); the bell always rings over it.

   THE PHONE'S OWN SWITCHES WIN, as for the bell: the same ambient session, so
   the silent switch silences it and the person's music plays on.

   IT STOPS WITH THE SITTING'S CLOCK. `pauseRiver` when the app leaves the
   front, `resumeRiver` on return, `stopRiver` as the sitting closes.

   IT NEVER STOPS THE SITTING. Every call swallows its own failure. */

const BEDS: Record<GhatId, () => number> = {
  "ganga-haridwar": () => require("../../assets/sounds/river-ganga.m4a") as number,
  "triveni-prayagraj": () => require("../../assets/sounds/river-triveni.m4a") as number,
  "yamuna-mathura": () => require("../../assets/sounds/river-yamuna.m4a") as number,
  "godavari-nashik": () => require("../../assets/sounds/river-godavari.m4a") as number,
  "shipra-ujjain": () => require("../../assets/sounds/river-shipra.m4a") as number,
  "kaveri-talakaveri": () => require("../../assets/sounds/river-kaveri.m4a") as number,
};

/** The bed's volume for the day's flow; `usual` when the day has no band. */
const USUAL = 0.32;
const LEVEL: Record<FlowBand, number> = { slack: 0.2, low: 0.26, usual: USUAL, full: 0.4, spate: 0.5 };

/** How loud the river plays for the day's band. Exported for the test. */
export function riverLevel(band: FlowBand | null | undefined): number {
  return (band && LEVEL[band]) || USUAL;
}

type Player = { volume: number; loop: boolean; play(): void; pause(): void; release?(): void };
type Audio = {
  createAudioPlayer(source: number): Player;
  setAudioModeAsync(mode: Record<string, unknown>): Promise<void>;
};

let river: { player: Player; mode: Promise<void> } | null = null;

function audio(): Audio | null {
  try {
    return require("expo-audio") as Audio;
  } catch {
    return null;
  }
}

/** Starts the water's bed at the day's level, unless the person has turned the sound off. */
export function startRiver(water: GhatId, band: FlowBand | null | undefined): void {
  if (river || !useSettings.getState().sound) return;
  const a = audio();
  if (!a) return;
  try {
    const mode = a.setAudioModeAsync({ ...AUDIO_MODE }).catch(() => {});
    const player = a.createAudioPlayer(BEDS[water]());
    player.volume = riverLevel(band);
    player.loop = true;
    const now = { player, mode };
    river = now;
    const play = () => {
      if (river !== now) return;
      try {
        player.play();
      } catch {
        // Silent, and the sitting goes on.
      }
    };
    mode.then(play, play);
  } catch {
    river = null;
  }
}

export function pauseRiver(): void {
  try {
    river?.player.pause();
  } catch {
    // Already quiet.
  }
}

export function resumeRiver(): void {
  try {
    river?.player.play();
  } catch {
    // Silent, and the sitting goes on.
  }
}

/** Hands the player back to the phone. */
export function stopRiver(): void {
  const was = river;
  river = null;
  if (!was) return;
  try {
    was.player.pause();
    was.player.release?.();
  } catch {
    // Already gone.
  }
}
