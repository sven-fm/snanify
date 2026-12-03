import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { LIMITS, type GhatId } from "@/shared/app";
import { migratePortraitUri, type KeptName } from "~/store/kept";

export type Profile = {
  place: {
    lat: number;
    lon: number;
    label: string;
    source: "city" | "gps";
    citySlug?: string;
  } | null;
  water: GhatId | null;
  prayerId: string | null;
  names: string[];
  /** The portrait's kept name, relative to the documents folder (src/store/kept.ts), or the web build's blob uri. */
  photoUri: KeptName | null;
  sankalp: string;
};

export const EMPTY_PROFILE: Profile = {
  place: null,
  water: null,
  prayerId: null,
  names: [],
  photoUri: null,
  sankalp: "",
};

/** Trim, drop empties, at most LIMITS.maxNames, each at most LIMITS.nameChars. */
export function cleanNames(names: string[]): string[] {
  return names
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .slice(0, LIMITS.maxNames)
    .map((n) => n.slice(0, LIMITS.nameChars));
}

export function cleanSankalp(s: string): string {
  return s.trim().slice(0, LIMITS.sankalpChars);
}

export function setupComplete(p: Profile): boolean {
  return (
    p.place !== null &&
    p.water !== null &&
    p.prayerId !== null &&
    cleanNames(p.names).length > 0 &&
    cleanSankalp(p.sankalp).length > 0
  );
}

/** A patch with its names and sankalp cleaned, as every store of the sheet keeps them. */
export function cleanPatch(patch: Partial<Profile>): Partial<Profile> {
  return {
    ...patch,
    ...(patch.names ? { names: cleanNames(patch.names) } : {}),
    ...(patch.sankalp !== undefined ? { sankalp: cleanSankalp(patch.sankalp) } : {}),
  };
}

/** Only the profile's own fields, from a store that also holds actions. */
export function profileOf(p: Profile): Profile {
  return { place: p.place, water: p.water, prayerId: p.prayerId, names: p.names, photoUri: p.photoUri, sankalp: p.sankalp };
}

type ProfileStore = Profile & {
  update: (patch: Partial<Profile>) => void;
  reset: () => void;
};

export const useProfile = create<ProfileStore>()(
  persist(
    (set) => ({
      ...EMPTY_PROFILE,
      update: (patch) => set(cleanPatch(patch)),
      reset: () => set({ ...EMPTY_PROFILE }),
    }),
    {
      name: "snanify.profile",
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // Version 1 kept an absolute path, which iOS moves with the app's container.
      migrate: (persisted, version) => {
        const state = persisted as Partial<Profile>;
        if (version < 2) state.photoUri = migratePortraitUri(state.photoUri ?? null);
        return state as ProfileStore;
      },
    },
  ),
);
