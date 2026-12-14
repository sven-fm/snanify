import { PROOF_IS_PLACEHOLDER } from "@/shared/app";

/* The welcome's copy moved to src/content/app/welcome.ts, one definition for
   the phone and the site. This file keeps the app's import path and the one
   line only a build of the app can answer. */

export { WELCOME, PROOF_IS_PLACEHOLDER } from "@/shared/app";

/** Whether this build shows the proof: always in development, in a store build only once it is real. */
export function showProof(dev: boolean = __DEV__): boolean {
  return dev || !PROOF_IS_PLACEHOLDER;
}
