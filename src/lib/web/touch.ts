import type { TouchWeight } from "@/shared/app";

/* The app's touches in the browser. A port of apps/mobile/src/kit/touch.ts,
   with the weights from the one shared definition (src/lib/local/cues.ts).

   ANDROID AND EVERY BROWSER WITH THE VIBRATION API get a pulse per weight,
   and the mark its own three-beat pattern. Chrome refuses a vibration before
   the page's first tap and logs it, so nothing is asked of it until then.

   AN IPHONE HAS NO VIBRATION API. Safari 18 gives one light tick when a
   `<input type="checkbox" switch>` toggles, and only from a tap, so a touch
   inside a gesture clicks a hidden switch's label. A touch from a timer gets
   nothing there.

   A TOUCH NEVER STOPS THE SITTING. Every call swallows its own failure, and
   nothing touches `window` or `document` at import. */

/** Each weight as a pulse, in milliseconds. */
export const PULSE_MS: Record<TouchWeight, number> = { soft: 10, light: 15, medium: 25, heavy: 40 };

/** The sitting is done: three beats. */
export const DONE_PATTERN = [30, 60, 40];

type Nav = Navigator & { userActivation?: { hasBeenActive: boolean } };

function nav(): Nav | undefined {
  try {
    return globalThis.navigator as Nav | undefined;
  } catch {
    return undefined;
  }
}

/** What this browser can do with a touch. */
export function touchKind(n: Navigator | undefined = nav()): "vibrate" | "ios-tick" | "none" {
  try {
    if (!n) return "none";
    if (typeof n.vibrate === "function") return "vibrate";
    const ua = n.userAgent ?? "";
    // iPadOS asks for the desktop site and says Macintosh; the touch points tell it apart.
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (n.maxTouchPoints ?? 0) > 1)) return "ios-tick";
  } catch {
    // Quiet.
  }
  return "none";
}

function vibrate(pattern: number | number[]): void {
  const n = nav();
  if (!n || typeof n.vibrate !== "function") return;
  // Before the first tap Chrome refuses and logs; skip the noise.
  if (n.userActivation && !n.userActivation.hasBeenActive) return;
  n.vibrate(pattern);
}

let tick: { click(): void } | null = null;

/** The hidden switch whose label a tap clicks for Safari's tick. Made once, on first use. */
function iosTick(): { click(): void } | null {
  if (tick) return tick;
  if (typeof document === "undefined") return null;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = "snanify-tick";
  input.tabIndex = -1;
  input.setAttribute("switch", "");
  input.setAttribute("aria-hidden", "true");
  const label = document.createElement("label");
  label.htmlFor = input.id;
  label.setAttribute("aria-hidden", "true");
  label.style.cssText =
    "position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;clip-path:inset(50%)";
  label.appendChild(input);
  document.body.appendChild(label);
  tick = label;
  return tick;
}

/**
 * One touch at this weight. `inGesture` says the call runs inside the
 * person's own tap or press, which an iPhone needs for its tick. Never throws.
 */
export function touch(weight: TouchWeight, inGesture = false): void {
  try {
    const kind = touchKind();
    if (kind === "vibrate") vibrate(PULSE_MS[weight]);
    else if (kind === "ios-tick" && inGesture) iosTick()?.click();
  } catch {
    // Quiet, and the sitting goes on.
  }
}

/** The sitting is done. The mark comes from a timer, so an iPhone feels nothing. */
export function touchDone(): void {
  try {
    if (touchKind() === "vibrate") vibrate(DONE_PATTERN);
  } catch {
    // Quiet.
  }
}
