import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SOUND_FILES,
  audioState,
  pauseSound,
  playCues,
  prepareSitting,
  resumeSound,
  setAudioFactory,
  startRiver,
  stopSitting,
  unlockSound,
  type AudioContextLike,
} from "@/lib/web/sound";
import { riverLevel, TONE_VOLUME } from "@/shared/app";

/* ---------------------------------------------------------------------------
   The browser's bell, soft tone and river bed (Review Focus 1).

   Safari opens an AudioContext only inside a tap and suspends it when the
   phone locks. Every call here must leave the sitting running, in silence if
   it must. The context is a fake that records what was asked of it.
   --------------------------------------------------------------------------- */

type Started = { tone: string; when: number; gain: number; stopped: boolean };

function fakeContext(opts: { resume?: "ok" | "reject" } = {}) {
  const started: Started[] = [];
  const calls = { resume: 0, suspend: 0 };
  const ctx = {
    state: "suspended" as string,
    currentTime: 0,
    destination: {},
    resume: vi.fn(() => {
      calls.resume++;
      if (opts.resume === "reject") return Promise.reject(new Error("interrupted"));
      ctx.state = "running";
      return Promise.resolve();
    }),
    suspend: vi.fn(() => {
      calls.suspend++;
      ctx.state = "suspended";
      return Promise.resolve();
    }),
    createGain: () => {
      const node = { gain: { value: 1 }, connect: vi.fn(), disconnect: vi.fn() };
      return node;
    },
    createBufferSource: () => {
      const src = {
        buffer: null as unknown,
        connect: vi.fn((to: { gain: { value: number } }) => {
          src.gainNode = to;
        }),
        gainNode: null as null | { gain: { value: number } },
        start: vi.fn((when = 0) => {
          started.push({ tone: String((src.buffer as { tone: string }).tone), when, gain: src.gainNode?.gain.value ?? -1, stopped: false });
        }),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
      return src;
    },
    decodeAudioData: vi.fn((buf: ArrayBuffer) => Promise.resolve({ tone: new TextDecoder().decode(buf) })),
    createMediaElementSource: vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() })),
  };
  return { ctx: ctx as unknown as AudioContextLike & { state: string }, started, calls };
}

/** fetch answers each tone file with its own name, so the fake decode can tell them apart. */
function fakeFetch() {
  return vi.fn((url: string) =>
    Promise.resolve({
      ok: true,
      arrayBuffer: () => Promise.resolve(new TextEncoder().encode(url.includes("bell") ? "bell" : "soft").buffer),
    }),
  );
}

/** Lets the fetch and decode promises settle. */
async function settle() {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

beforeEach(() => {
  vi.stubGlobal("fetch", fakeFetch());
});

afterEach(() => {
  setAudioFactory(null);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("without a context", () => {
  it("every export returns without throwing, and the state is none", async () => {
    setAudioFactory(null);
    expect(unlockSound()).toBe("none");
    expect(audioState()).toBe("none");
    expect(() => prepareSitting("ganga-haridwar", "spate", () => true)).not.toThrow();
    const cancel = playCues("ready", "reading");
    expect(() => cancel()).not.toThrow();
    expect(() => startRiver()).not.toThrow();
    expect(() => pauseSound()).not.toThrow();
    await expect(resumeSound()).resolves.toBe("none");
    expect(() => stopSitting()).not.toThrow();
    expect(audioState()).toBe("none");
  });

  it("a factory that throws is the same as none", () => {
    setAudioFactory(() => {
      throw new Error("no audio here");
    });
    expect(unlockSound()).toBe("none");
    expect(audioState()).toBe("none");
  });

  it("names a file for each of the six waters", () => {
    expect(SOUND_FILES.bell).toBe("/sounds/bell.m4a");
    expect(SOUND_FILES.beds["triveni-prayagraj"]).toBe("/sounds/river-triveni.m4a");
    expect(Object.keys(SOUND_FILES.beds)).toHaveLength(6);
  });
});

describe("with a context", () => {
  it("unlocks inside the tap and runs", () => {
    const { ctx, calls } = fakeContext();
    setAudioFactory(() => ctx);
    expect(unlockSound()).toBe("running");
    expect(audioState()).toBe("running");
    expect(calls.resume).toBe(1);
  });

  it("asks Safari for an ambient session where it can", () => {
    const { ctx } = fakeContext();
    const session = { type: "auto" };
    vi.stubGlobal("navigator", { audioSession: session });
    setAudioFactory(() => ctx);
    unlockSound();
    expect(session.type).toBe("ambient");
  });

  it("pauses by suspending", () => {
    const { ctx, calls } = fakeContext();
    setAudioFactory(() => ctx);
    unlockSound();
    pauseSound();
    expect(calls.suspend).toBe(1);
    expect(audioState()).toBe("suspended");
  });

  it("a resume that rejects is interrupted, and nothing throws", async () => {
    const { ctx } = fakeContext({ resume: "reject" });
    setAudioFactory(() => ctx);
    unlockSound();
    pauseSound();
    await expect(resumeSound()).resolves.toBe("interrupted");
  });

  it("a resume that succeeds runs again", async () => {
    const { ctx } = fakeContext();
    setAudioFactory(() => ctx);
    unlockSound();
    pauseSound();
    await expect(resumeSound()).resolves.toBe("running");
  });

  it("the filled sankalp rings the bell, then the soft tone three seconds on, and cancel clears it", async () => {
    vi.useFakeTimers();
    const { ctx, started } = fakeContext();
    setAudioFactory(() => ctx);
    prepareSitting("ganga-haridwar", null, () => true);
    unlockSound();
    await settle();

    const cancel = playCues("hold", "stillness");
    await settle();
    expect(started.map((s) => s.tone)).toEqual(["bell"]);
    expect(started[0].gain).toBe(TONE_VOLUME.bell);

    vi.advanceTimersByTime(2999);
    await settle();
    expect(started).toHaveLength(1);
    vi.advanceTimersByTime(1);
    await settle();
    expect(started.map((s) => s.tone)).toEqual(["bell", "soft"]);
    expect(started[1].gain).toBe(TONE_VOLUME.soft);

    started.length = 0;
    const cancelled = playCues("hold", "stillness");
    await settle();
    cancelled();
    vi.advanceTimersByTime(5000);
    await settle();
    expect(started.map((s) => s.tone)).toEqual(["bell"]);
    cancel();
  });

  it("the first bell waits for its decode rather than being lost", async () => {
    const { ctx, started } = fakeContext();
    setAudioFactory(() => ctx);
    prepareSitting("ganga-haridwar", null, () => true);
    unlockSound();
    playCues("ready", "reading");
    await settle();
    expect(started.map((s) => s.tone)).toEqual(["bell"]);
  });

  it("with the sound off nothing starts", async () => {
    vi.useFakeTimers();
    const { ctx, started } = fakeContext();
    setAudioFactory(() => ctx);
    prepareSitting("ganga-haridwar", "spate", () => false);
    unlockSound();
    await settle();
    playCues("hold", "stillness");
    startRiver();
    vi.advanceTimersByTime(5000);
    await settle();
    expect(started).toHaveLength(0);
  });

  it("stopSitting clears what is still waiting", async () => {
    vi.useFakeTimers();
    const { ctx, started } = fakeContext();
    setAudioFactory(() => ctx);
    prepareSitting("ganga-haridwar", null, () => true);
    unlockSound();
    await settle();
    playCues("stillness", "mark");
    await settle();
    stopSitting();
    vi.advanceTimersByTime(5000);
    await settle();
    expect(started.map((s) => s.tone)).toEqual(["soft"]);
  });
});

describe("the river bed", () => {
  function fakeDocument() {
    const el = {
      loop: false,
      preload: "",
      src: "",
      paused: true,
      play: vi.fn(() => {
        el.paused = false;
        return Promise.resolve();
      }),
      pause: vi.fn(() => {
        el.paused = true;
      }),
      load: vi.fn(),
      removeAttribute: vi.fn(),
      setAttribute: vi.fn(),
    };
    vi.stubGlobal("document", { createElement: () => el });
    return el;
  }

  it("streams the water's bed through a gain at the day's level, looping", async () => {
    const el = fakeDocument();
    const { ctx } = fakeContext();
    const gains: { gain: { value: number } }[] = [];
    const make = ctx.createGain.bind(ctx);
    (ctx as unknown as { createGain: () => unknown }).createGain = () => {
      const g = make();
      gains.push(g);
      return g;
    };
    setAudioFactory(() => ctx);
    prepareSitting("shipra-ujjain", "spate", () => true);
    expect(el.src).toBe("/sounds/river-shipra.m4a");
    expect(el.loop).toBe(true);
    expect(el.preload).toBe("auto");
    unlockSound();
    await settle();
    startRiver();
    expect(el.play).toHaveBeenCalled();
    expect(ctx.createMediaElementSource).toHaveBeenCalledTimes(1);
    expect(gains.some((g) => g.gain.value === riverLevel("spate"))).toBe(true);

    pauseSound();
    expect(el.pause).toHaveBeenCalled();
    stopSitting();
    expect(el.removeAttribute).toHaveBeenCalledWith("src");
  });

  it("stays quiet with the sound off", () => {
    const el = fakeDocument();
    const { ctx } = fakeContext();
    setAudioFactory(() => ctx);
    prepareSitting("shipra-ujjain", null, () => false);
    unlockSound();
    startRiver();
    expect(el.play).not.toHaveBeenCalled();
  });
});
