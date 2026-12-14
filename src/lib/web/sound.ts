import {
  TONE_VOLUME,
  cuesFor,
  riverLevel,
  type FlowBand,
  type GhatId,
  type Phase,
  type Tone,
} from "@/shared/app";

/* The sitting's sound in the browser: the bell, the soft tone and the river
   bed under them. A port of the app's apps/mobile/src/sitting/sound.ts and
   riverSound.ts, with the cues and the levels from the one shared definition
   (src/lib/local/cues.ts).

   ONE CONTEXT, OPENED INSIDE A TAP. Safari starts an AudioContext only from a
   user gesture, so `unlockSound` creates or resumes it synchronously inside
   the tap that begins the sitting. Nothing here creates a context outside
   `unlockSound`: a context made outside a gesture starts suspended and Chrome
   logs a warning for it.

   THE PHONE'S OWN SWITCHES WIN. Safari 17 and later read
   `navigator.audioSession.type`; "ambient" respects the ring switch and lets
   the person's music play on, as the app's session does.

   THE TONES ARE DECODED, THE BED STREAMS. Bell and soft are small and are
   fetched as the sitting opens and decoded once the context exists. A river
   bed runs three and a half minutes, about 70 MB decoded, so it plays from an
   `<audio loop>` element instead. iOS ignores `audio.volume`, so the element
   is routed through a GainNode at `riverLevel(band)`, and it never plays
   until that route exists, or it would play at full volume.

   THE CLOCK PAUSES, THE SOUND PAUSES. `pauseSound` suspends the context and
   the bed when the page is hidden; `resumeSound` asks for both back. A phone
   that was locked leaves Safari's context "interrupted", and a resume outside
   a tap may refuse or never settle: that is reported as "interrupted", and
   the next tap's `unlockSound` brings the sound back.

   THE SOUND NEVER STOPS THE SITTING. Every export swallows its own failure:
   a browser without Web Audio, a file that will not load, a refused play.
   The sitting runs on in silence. Nothing touches `window` at import, so
   the module is safe on the server. */

/* --- the shapes this module uses, so a test can hand in a fake ----------- */

type NodeLike = { connect(to: unknown): unknown; disconnect?(): void };
type GainLike = NodeLike & { gain: { value: number } };
type SourceLike = NodeLike & { buffer: unknown; start(when?: number): void; stop(when?: number): void };
type MediaLike = {
  loop: boolean;
  preload: string;
  src: string;
  play(): Promise<void> | void;
  pause(): void;
  load(): void;
  removeAttribute(name: string): void;
  setAttribute(name: string, value: string): void;
};

/** The part of an `AudioContext` this module uses. */
export type AudioContextLike = {
  readonly state: string;
  readonly currentTime: number;
  readonly destination: unknown;
  resume(): Promise<void>;
  suspend(): Promise<void>;
  createGain(): GainLike;
  createBufferSource(): SourceLike;
  decodeAudioData(data: ArrayBuffer): Promise<unknown>;
  createMediaElementSource(el: MediaLike): NodeLike;
};

/** Where the sounds are served. public/sounds, copied from the app's assets. */
export const SOUND_FILES: { bell: string; soft: string; beds: Record<GhatId, string> } = {
  bell: "/sounds/bell.m4a",
  soft: "/sounds/soft.m4a",
  beds: {
    "ganga-haridwar": "/sounds/river-ganga.m4a",
    "triveni-prayagraj": "/sounds/river-triveni.m4a",
    "yamuna-mathura": "/sounds/river-yamuna.m4a",
    "godavari-nashik": "/sounds/river-godavari.m4a",
    "shipra-ujjain": "/sounds/river-shipra.m4a",
    "kaveri-talakaveri": "/sounds/river-kaveri.m4a",
  },
};

export type AudioState = "none" | "suspended" | "running" | "interrupted";

/** A cue whose tone is still decoding rings if it is at most this late. */
const LATE_MS = 1000;
/** How long a resume may take before the context counts as interrupted. */
const RESUME_WAIT_MS = 1500;
const TONES: Tone[] = ["bell", "soft"];

/* --- the module's state ---------------------------------------------------- */

type Bed = {
  el: MediaLike;
  gain: GainLike | null;
  level: number;
  started: boolean;
};

let factory: (() => AudioContextLike | null) | null = null;
let ctx: AudioContextLike | null = null;
/** Set when the context would not resume; cleared when a tap brings it back. */
let interrupted = false;
/** Set while the page is hidden: a cue that comes due then stays silent. */
let paused = false;
let isOn: () => boolean = () => false;
let raw: Promise<Partial<Record<Tone, ArrayBuffer>>> | null = null;
let tones: Promise<Partial<Record<Tone, { buffer: unknown; gain: GainLike }>>> | null = null;
let bed: Bed | null = null;
const waiting = new Set<ReturnType<typeof setTimeout>>();

function defaultContext(): AudioContextLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { AudioContext?: new () => unknown; webkitAudioContext?: new () => unknown };
  const C = w.AudioContext ?? w.webkitAudioContext;
  return C ? (new C() as AudioContextLike) : null;
}

/** For tests: the context to use, or null for the browser's own. Forgets everything. */
export function setAudioFactory(f: (() => AudioContextLike) | null): void {
  stopSitting();
  factory = f;
  ctx = null;
  interrupted = false;
  paused = false;
  raw = null;
  tones = null;
}

function on(): boolean {
  try {
    return isOn();
  } catch {
    return false;
  }
}

function ambient(): void {
  try {
    const session = (globalThis.navigator as { audioSession?: { type: string } } | undefined)?.audioSession;
    if (session) session.type = "ambient";
  } catch {
    // The browser keeps its own session.
  }
}

/* --- the context ------------------------------------------------------------ */

/**
 * Creates or resumes the one context. Call it synchronously inside a tap:
 * Safari opens audio only from a gesture.
 */
export function unlockSound(): AudioState {
  try {
    ambient();
    if (!ctx) ctx = (factory ?? defaultContext)() ?? null;
    if (!ctx) return "none";
    interrupted = false;
    paused = false;
    ctx.resume().catch(() => {
      interrupted = true;
    });
    connectBed();
    decodeTones();
    blessBed();
  } catch {
    // Silent, and the sitting goes on.
  }
  return audioState();
}

export function audioState(): AudioState {
  try {
    if (!ctx) return "none";
    const s = ctx.state;
    if (s === "closed") return "none";
    if (s === "interrupted" || interrupted) return "interrupted";
    if (s === "running") return "running";
    return "suspended";
  } catch {
    return "none";
  }
}

/* --- preparing a sitting ---------------------------------------------------- */

function fetchTones(): void {
  if (raw) return;
  raw = (async () => {
    const out: Partial<Record<Tone, ArrayBuffer>> = {};
    await Promise.all(
      TONES.map(async (tone) => {
        try {
          const res = await fetch(SOUND_FILES[tone]);
          if (res.ok) out[tone] = await res.arrayBuffer();
        } catch {
          // This tone stays silent; the other may still ring.
        }
      }),
    );
    return out;
  })();
}

/** Decodes the fetched tones once a context exists. Each buffer is decoded once. */
function decodeTones(): void {
  const c = ctx;
  if (tones || !raw || !c) return;
  const fetched = raw;
  tones = (async () => {
    const out: Partial<Record<Tone, { buffer: unknown; gain: GainLike }>> = {};
    const data = await fetched;
    await Promise.all(
      TONES.map(async (tone) => {
        const bytes = data[tone];
        if (!bytes) return;
        try {
          const buffer = await c.decodeAudioData(bytes);
          const gain = c.createGain();
          gain.gain.value = TONE_VOLUME[tone];
          gain.connect(c.destination);
          out[tone] = { buffer, gain };
        } catch {
          // This tone stays silent.
        }
      }),
    );
    return out;
  })();
}

function makeBed(water: GhatId, band: FlowBand | null): void {
  if (typeof document === "undefined") return;
  const el = document.createElement("audio") as unknown as MediaLike;
  el.loop = true;
  el.preload = "auto";
  el.setAttribute("playsinline", "");
  el.src = SOUND_FILES.beds[water];
  bed = { el, gain: null, level: riverLevel(band), started: false };
}

/** Routes the bed through its gain. Until then it never plays: iOS would play it at full volume. */
function connectBed(): void {
  const b = bed;
  const c = ctx;
  if (!b || b.gain || !c) return;
  try {
    const gain = c.createGain();
    gain.gain.value = b.started ? b.level : 0;
    c.createMediaElementSource(b.el).connect(gain);
    gain.connect(c.destination);
    b.gain = gain;
  } catch {
    // The bed stays silent.
  }
}

/**
 * Inside the tap, the bed plays once at zero gain, so a later `startRiver`
 * from a timer or an effect is a play Safari already allowed.
 */
function blessBed(): void {
  const b = bed;
  if (!b?.gain || !on()) return;
  try {
    const played = b.el.play();
    const after = () => {
      if (bed === b && !b.started) b.el.pause();
    };
    if (played) played.then(after, () => {});
    else after();
  } catch {
    // Refused; startRiver will try again.
  }
}

/**
 * Readies a sitting at this water: fetches the two tones and sets the
 * water's bed at the day's level. `isOn` is read at every play, so the
 * person's sound setting holds throughout.
 */
export function prepareSitting(water: GhatId, band: FlowBand | null, isOnNow: () => boolean): void {
  try {
    stopSitting();
    isOn = isOnNow;
    ambient();
    if (!on()) return;
    fetchTones();
    decodeTones();
    makeBed(water, band);
    connectBed();
  } catch {
    // Silent, and the sitting goes on.
  }
}

/* --- playing ---------------------------------------------------------------- */

function ring(tone: Tone, due: number): void {
  if (!on() || paused || !tones) return;
  const c = ctx;
  tones
    .then((ready) => {
      const t = ready[tone];
      if (!t || !c || c !== ctx || paused || !on() || Date.now() - due > LATE_MS) return;
      const src = c.createBufferSource();
      src.buffer = t.buffer;
      src.connect(t.gain);
      src.start(0);
    })
    .catch(() => {});
}

/**
 * Sounds what the move from one part to the next calls for. The first cue
 * rings now, the rest after their delay. Returns a cancel for those still
 * waiting.
 */
export function playCues(from: Phase, to: Phase): () => void {
  const mine: ReturnType<typeof setTimeout>[] = [];
  try {
    if (!on()) return () => {};
    for (const cue of cuesFor(from, to)) {
      const due = Date.now() + cue.after;
      if (cue.after === 0) {
        ring(cue.tone, due);
        continue;
      }
      const id = setTimeout(() => {
        waiting.delete(id);
        ring(cue.tone, due);
      }, cue.after);
      waiting.add(id);
      mine.push(id);
    }
  } catch {
    // Silent, and the sitting goes on.
  }
  return () => {
    for (const id of mine) {
      clearTimeout(id);
      waiting.delete(id);
    }
  };
}

/** The river begins under the sitting, at the day's level. */
export function startRiver(): void {
  try {
    const b = bed;
    if (!b || !on()) return;
    connectBed();
    if (!b.gain) return;
    b.started = true;
    b.gain.gain.value = b.level;
    if (paused) return;
    const played = b.el.play();
    if (played) played.catch(() => {});
  } catch {
    // Silent, and the sitting goes on.
  }
}

/** The page is hidden: the context and the bed stop with the clock. */
export function pauseSound(): void {
  paused = true;
  try {
    bed?.el.pause();
  } catch {
    // Already quiet.
  }
  try {
    ctx?.suspend().catch(() => {});
  } catch {
    // Already quiet.
  }
}

/**
 * The page is back: asks for the context and the bed again. Resolves
 * "interrupted" when the context will not run without a tap; the sitting
 * goes on in silence and a tap's `unlockSound` brings the sound back.
 */
export async function resumeSound(): Promise<AudioState> {
  paused = false;
  const c = ctx;
  if (!c) return "none";
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const ok = await Promise.race([
      c.resume().then(
        () => true,
        () => false,
      ),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), RESUME_WAIT_MS);
      }),
    ]);
    clearTimeout(timer);
    if (!ok || c.state !== "running") {
      interrupted = true;
      return "interrupted";
    }
    interrupted = false;
    const b = bed;
    if (b?.started && b.gain && on()) {
      const played = b.el.play();
      if (played) await played.catch(() => {});
    }
  } catch {
    interrupted = true;
    return "interrupted";
  }
  return audioState();
}

/** The sitting closes: what is waiting is cleared and the bed handed back. The context stays for the next. */
export function stopSitting(): void {
  for (const id of waiting) clearTimeout(id);
  waiting.clear();
  const b = bed;
  bed = null;
  isOn = () => false;
  if (!b) return;
  try {
    b.el.pause();
    b.el.removeAttribute("src");
    b.el.load();
  } catch {
    // Already gone.
  }
  try {
    b.gain?.disconnect?.();
  } catch {
    // Already gone.
  }
}
