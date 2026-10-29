import { router } from "expo-router";
import { useEffect } from "react";

/* What first open's Begin leads to. Begin completes setup, which swaps the
   onboarding stack for the tabs; a screen pushed from the sankalp in that swap
   is lost. So Begin leaves the next screen here and the Snan tab, mounted on
   the far side of the swap, opens it. */

type Next = "/sitting" | "/after-snan?before=1";

let pending: Next | null = null;

export function startAfterSetup(next: Next): void {
  pending = next;
}

/** Take what Begin left, once. Exported for the test. */
export function takePending(): Next | null {
  const next = pending;
  pending = null;
  return next;
}

/** The Snan tab calls this: it opens what first open's Begin asked for. */
export function useStartAfterSetup(): void {
  useEffect(() => {
    const next = takePending();
    if (next) router.push(next);
  }, []);
}
