import type { GhatId } from "@/content/muhurat";
import { RIVERS } from "@/content/rivers";
import { cleanNames, type Profile } from "@/lib/local/profile";
import { SETUP_STEPS, type SetupStep } from "@/lib/local/setup-steps";
import { localePath, type Lang } from "@/lib/locales";

/* Where /start opens and how it says so in its URL. Each step is its own
   entry in the browser's history, so Back walks the steps and a reload lands
   on the step in hand. The defaults (the place, first open) stay out of the
   link, so the plain /start is the first screen. */

/** First open writes as it goes; an edit holds a draft until Save; an import is an edit of a sheet brought in. */
export type StartMode = "first" | "edit" | "import";

export type StartOpts = { water?: GhatId; step?: SetupStep; mode?: StartMode; then?: "sit" };

export type StartQuery = { step: SetupStep; mode: StartMode; water: GhatId | null; then: "sit" | null };

/**
 * Where an edit keeps its draft for the tab's life (sessionStorage), so a
 * reload mid-edit keeps it. An import writes the sheet it brings here before
 * it opens /start with `mode=import`.
 */
export const DRAFT_KEY = "snanify.draft";

const MODES: readonly StartMode[] = ["first", "edit", "import"];

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function isWater(v: string | undefined): v is GhatId {
  return v !== undefined && RIVERS.some((r) => r.slug === v);
}

/** The link to a step of /start, in this edition. */
export function startHref(lang: Lang, opts: StartOpts = {}): string {
  const q = new URLSearchParams();
  if (opts.step && opts.step !== "place") q.set("step", opts.step);
  if (opts.mode && opts.mode !== "first") q.set("mode", opts.mode);
  if (opts.water) q.set("water", opts.water);
  if (opts.then) q.set("then", opts.then);
  const s = q.toString();
  return `${localePath(lang, "/start")}${s ? `?${s}` : ""}`;
}

/**
 * The step a sheet can open on: the one asked for, or the first step whose
 * answer is still missing when that comes earlier. A link or a reload never
 * lands past an empty step.
 */
export function reachableStep(sheet: Profile, asked: SetupStep): SetupStep {
  const missing: SetupStep = !sheet.place
    ? "place"
    : !sheet.water
      ? "water"
      : !sheet.prayerId || cleanNames(sheet.names).length === 0
        ? "sheet"
        : "sankalp";
  return SETUP_STEPS.indexOf(asked) <= SETUP_STEPS.indexOf(missing) ? asked : missing;
}

/** What a /start URL asks for; anything unknown falls back to the first screen. */
export function parseStart(q: Record<string, string | string[] | undefined>): StartQuery {
  const step = one(q.step);
  const mode = one(q.mode);
  const water = one(q.water);
  return {
    step: SETUP_STEPS.includes(step as SetupStep) ? (step as SetupStep) : "place",
    mode: MODES.includes(mode as StartMode) ? (mode as StartMode) : "first",
    water: isWater(water) ? water : null,
    then: one(q.then) === "sit" ? "sit" : null,
  };
}
