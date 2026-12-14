import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { cleanPatch, EMPTY_PROFILE, type Profile } from "@/shared/app";
import { migratePortraitUri } from "~/store/kept";

/* The profile's shape and its cleaning moved to src/lib/local/profile.ts, one
   definition for the phone and the site. This file keeps the app's import
   path and the phone's store. */

export {
  EMPTY_PROFILE,
  cleanNames,
  cleanSankalp,
  setupComplete,
  cleanPatch,
  profileOf,
  type Profile,
} from "@/shared/app";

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
