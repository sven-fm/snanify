import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { LIMITS, type GhatId } from "@/shared/app";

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
  photoUri: string | null;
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

type ProfileStore = Profile & {
  update: (patch: Partial<Profile>) => void;
  reset: () => void;
};

export const useProfile = create<ProfileStore>()(
  persist(
    (set) => ({
      ...EMPTY_PROFILE,
      update: (patch) =>
        set({
          ...patch,
          ...(patch.names ? { names: cleanNames(patch.names) } : {}),
          ...(patch.sankalp !== undefined ? { sankalp: cleanSankalp(patch.sankalp) } : {}),
        }),
      reset: () => set({ ...EMPTY_PROFILE }),
    }),
    { name: "snanify.profile", version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
