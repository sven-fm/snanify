import { createContext, useContext } from "react";
import { create } from "zustand";
import type { SetupStep } from "@/shared/app";
import { backupNow } from "~/account/backup";
import { redrawToday } from "~/patra/draw";
import { forgetPortrait } from "~/photo/portrait";
import { cleanPatch, EMPTY_PROFILE, profileOf, setupComplete, useProfile, type Profile } from "~/store/profile";

/* The four setup screens serve two journeys. On first open they write straight
   into the profile, which completes setup on Begin. From the Snan tab they edit
   a draft: the stored profile is the gate to the whole app (setupComplete), so
   it changes only when the draft is complete and the person saves. Leaving the
   edit leaves the profile exactly as it was.

   A change to the stored profile goes to the account at once (backupNow
   answers "signed-out" and sends nothing while nobody is signed in), so a
   second phone sees it before the next open. */

/** The stored profile changed: send it to the account. */
function saveToAccount(): void {
  backupNow().catch((e: unknown) => console.warn("account: the sheet is still on the phone", e));
}

export type SetupMode = "first" | "edit";

export const SetupMode = createContext<SetupMode>("first");

export function useSetupMode(): SetupMode {
  return useContext(SetupMode);
}

type SheetStore = Profile & { update: (patch: Partial<Profile>) => void };

/** The draft an edit works on. Held in memory only. */
export const useDraft = create<SheetStore>()((set) => ({
  ...EMPTY_PROFILE,
  update: (patch) => set(cleanPatch(patch)),
}));

/** The sheet the current journey works on: the profile on first open, the draft in an edit. */
export function useSheet<T>(selector: (s: SheetStore) => T): T {
  const mode = useSetupMode();
  const stored = useProfile(selector);
  const draft = useDraft(selector);
  return mode === "edit" ? draft : stored;
}

/* The steps moved to src/lib/local/setup-steps.ts, one definition for the phone and the site. */
export { SETUP_STEPS, type SetupStep } from "@/shared/app";

const HREF = {
  first: { place: "/onboarding/place", water: "/onboarding/water", sheet: "/onboarding/sheet", sankalp: "/onboarding/sankalp" },
  edit: { place: "/edit/place", water: "/edit/water", sheet: "/edit/sheet", sankalp: "/edit/sankalp" },
} as const;

/** Where a step lives in this journey. */
export function setupHref<M extends SetupMode, S extends SetupStep>(mode: M, step: S): (typeof HREF)[M][S] {
  return HREF[mode][step];
}

/** Starts an edit from the stored profile. */
export function beginEdit(): void {
  useDraft.setState(profileOf(useProfile.getState()));
}

/**
 * A photograph the sheet no longer shows. On first open it goes at once; in an
 * edit the stored profile's own photograph stays until the edit is saved.
 */
export function releasePhoto(mode: SetupMode, uri: string | null): void {
  if (!uri) return;
  if (mode === "edit" && uri === useProfile.getState().photoUri) return;
  forgetPortrait(uri);
}

/**
 * Saves the draft with its sankalp over the profile, only when the result is a
 * complete sheet. Returns whether it saved.
 */
export function saveEdit(sankalp: string): boolean {
  const next = profileOf({ ...useDraft.getState(), ...cleanPatch({ sankalp }) } as Profile);
  if (!setupComplete(next)) return false;
  const was = useProfile.getState().photoUri;
  useProfile.getState().update(next);
  if (was && was !== next.photoUri) forgetPortrait(was);
  useDraft.setState({ ...EMPTY_PROFILE });
  saveToAccount();
  // Today's Patra, when there is one, takes the sheet as it now stands.
  redrawToday();
  return true;
}

/** A photograph was chosen or removed. On first open that is the stored profile, so it goes to the account now; an edit sends it on save. */
export function photoChanged(mode: SetupMode): void {
  if (mode === "first") saveToAccount();
}

/** Leaves an edit unsaved: a photograph chosen in it goes, the profile stays. */
export function discardEdit(): void {
  const draft = useDraft.getState().photoUri;
  if (draft && draft !== useProfile.getState().photoUri) forgetPortrait(draft);
  useDraft.setState({ ...EMPTY_PROFILE });
}
