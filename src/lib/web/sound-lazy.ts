/* The sitting's sound, for a page that only starts a sitting. The module waits
   behind a dynamic import, fetched when the page is idle or the moment a
   finger lands on a press, so by the tap that follows `unlockSound()` is
   already here and runs synchronously inside the gesture, as Safari requires. */

type Sound = typeof import("./sound");

let mod: Sound | null = null;
let loading: Promise<Sound> | null = null;

export function preloadSound(): Promise<Sound> {
  loading ??= import("./sound").then((m) => (mod = m));
  return loading;
}

/** Unlocks inside the tap when the module is here (it is, after the pointerdown); else on arrival. */
export function unlockSoundSoon(): void {
  if (mod) {
    mod.unlockSound();
    return;
  }
  void preloadSound()
    .then((m) => m.unlockSound())
    .catch(() => {});
}

/** Fetches the module when the browser is next idle. */
export function preloadSoundWhenIdle(): () => void {
  if (typeof window === "undefined") return () => {};
  const run = () => void preloadSound().catch(() => {});
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(run, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(run, 1500);
  return () => clearTimeout(id);
}
