import { useSyncExternalStore } from "react";

/* Whether the launch has lifted off the app. The entrances wait for it, so a
   screen sets itself where the eye can see it rather than under the paper.
   A screen that mounts later (a tab opened for the first time) finds it true. */

let lifted = false;
const listeners = new Set<() => void>();

export function markLaunched(): void {
  if (lifted) return;
  lifted = true;
  listeners.forEach((l) => l());
}

export function useLaunched(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => lifted,
  );
}
