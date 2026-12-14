import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { recordMark, type MarkInput, type PatraEntry } from "@/shared/app";
import { migrateSheetUri } from "~/store/kept";

/* The entry's shape and `recordMark` moved to src/lib/local/patras.ts, one
   definition for the phone and the site. This file keeps the app's import
   path and the phone's store. */

export { recordMark, type MarkInput, type PatraEntry } from "@/shared/app";

type PatraStore = {
  entries: PatraEntry[];
  mark: (input: MarkInput) => { entry: PatraEntry; isNew: boolean };
  setImage: (day: string, imageUri: string) => void;
  /** A share target opened with this day's sheet: the shelf says "Sent". The phone cannot see the message itself. */
  markShared: (day: string) => void;
};

export const usePatras = create<PatraStore>()(
  persist(
    (set, get) => ({
      entries: [],
      mark: (input) => {
        const r = recordMark(get().entries, input);
        if (r.isNew) set({ entries: r.entries });
        return { entry: r.entry, isNew: r.isNew };
      },
      setImage: (day, imageUri) =>
        set({ entries: get().entries.map((e) => (e.day === day ? { ...e, imageUri } : e)) }),
      markShared: (day) =>
        set({ entries: get().entries.map((e) => (e.day === day ? { ...e, shared: true } : e)) }),
    }),
    {
      name: "snanify.patras",
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // Version 1 kept absolute paths, which iOS moves with the app's container.
      migrate: (persisted, version) => {
        const state = persisted as { entries?: PatraEntry[] };
        if (version < 2 && Array.isArray(state.entries)) {
          state.entries = state.entries.map((e) => ({ ...e, imageUri: migrateSheetUri(e.imageUri) }));
        }
        return state as PatraStore;
      },
    },
  ),
);
