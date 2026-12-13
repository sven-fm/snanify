import type { Phase } from "@/shared/app";
import { useSettings } from "~/store/settings";

/* The sitting's two sounds: the bell, one clear strike that rings out over
   about four and a half seconds, and a softer, shorter one for the stillness.
   Both are made by scripts/bell.mjs.

   THE PHONE'S OWN SWITCHES WIN. The session is ambient: the silent switch
   on iOS (and silent or vibrate on Android) silences the bell, and it plays
   over whatever else is playing, never pausing it. On Android "mixWithOthers"
   asks for no audio focus at all, so the person's music plays on at its own
   volume; `playsInSilentMode: false` makes expo-audio read the ringer mode at
   each play and hold the bell while it is silent or vibrate. The bell plays
   at media volume.

   THE SESSION IS SET BEFORE THE FIRST STRIKE. A play that reached the phone
   before the mode would take the default session, which pauses other audio
   and rings through silent, so every ring waits for the mode.

   LOADED AS THE SITTING OPENS, RELEASED AS IT CLOSES. Each player holds a
   native player and a media session on Android; `releaseSound` hands both
   back, and the next sitting loads them again.

   THE BELL NEVER STOPS THE SITTING. Every call here swallows its own failure:
   a build without the native module, the web, a test, a file that will not
   load. The sitting runs on in silence. */

export type Tone = "bell" | "soft";

/** The soft tone sits under the bell. */
const VOLUME: Record<Tone, number> = { bell: 1, soft: 0.55 };

type Player = { volume: number; play(): void; seekTo(seconds: number): Promise<void>; release?(): void };
type Audio = {
  createAudioPlayer(source: number): Player;
  setAudioModeAsync(mode: Record<string, unknown>): Promise<void>;
};

type Loaded = {
  players: Partial<Record<Tone, Player>>;
  /** Settles once the session is set, either way. */
  mode: Promise<void>;
  /** Tones that have rung since loading: a fresh player already stands at its start. */
  rung: Set<Tone>;
};

let loaded: Loaded | null = null;

function audio(): Audio | null {
  try {
    // Required here, so a missing native module is a quiet null rather than a crash at import.
    return require("expo-audio") as Audio;
  } catch {
    return null;
  }
}

/** The session every sound here plays in. Exported for the test. */
export const AUDIO_MODE = {
  playsInSilentMode: false,
  interruptionMode: "mixWithOthers",
  shouldPlayInBackground: false,
  allowsRecording: false,
} as const;

/** Loads both sounds once and sets the session. Safe to call again. */
export function prepareSound(): void {
  if (loaded) return;
  const players: Loaded["players"] = {};
  loaded = { players, mode: Promise.resolve(), rung: new Set() };
  const a = audio();
  if (!a) return;
  try {
    loaded.mode = a.setAudioModeAsync({ ...AUDIO_MODE }).catch(() => {});
  } catch {
    // The session stays as the phone has it; the players below may still load.
  }
  const sources: Record<Tone, number> = {
    bell: require("../../assets/sounds/bell.m4a") as number,
    soft: require("../../assets/sounds/soft.m4a") as number,
  };
  for (const tone of Object.keys(sources) as Tone[]) {
    try {
      const p = a.createAudioPlayer(sources[tone]);
      p.volume = VOLUME[tone];
      players[tone] = p;
    } catch {
      // This tone stays silent; the other may still ring.
    }
  }
}

/** Hands both players back to the phone. The next `prepareSound` or `ring` loads them again. */
export function releaseSound(): void {
  const was = loaded;
  loaded = null;
  if (!was) return;
  for (const p of Object.values(was.players)) {
    try {
      p?.release?.();
    } catch {
      // Already gone.
    }
  }
}

/** Rings one tone from its start, unless the person has turned the sound off. */
export function ring(tone: Tone): void {
  if (!useSettings.getState().sound) return;
  prepareSound();
  const now = loaded;
  const p = now?.players[tone];
  if (!now || !p) return;
  const fresh = !now.rung.has(tone);
  now.rung.add(tone);
  const play = () => {
    // Released while waiting: the sitting has closed.
    if (loaded !== now) return;
    try {
      p.play();
    } catch {
      // Silent, and the sitting goes on.
    }
  };
  const fromStart = () => {
    if (fresh || loaded !== now) return play();
    try {
      p.seekTo(0).then(play, play);
    } catch {
      play();
    }
  };
  now.mode.then(fromStart, fromStart);
}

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

/** For tests: forget the loaded players. */
export function resetSoundForTests(): void {
  loaded = null;
}
