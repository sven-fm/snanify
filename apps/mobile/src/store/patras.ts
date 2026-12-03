import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { GhatId, Lang } from "@/shared/app";
import type { AppWater } from "@/lib/app-rivers";
import { localDay } from "~/store/day";
import { migrateSheetUri, type KeptName } from "~/store/kept";

export type PatraEntry = {
  day: string;
  water: GhatId;
  madeAt: string;
  timeZone: string;
  morningNo: number;
  /** The tithi's name in both editions, so either language prints its own. */
  tithi: Record<Lang, string>;
  /** The day's occasion for this water in both editions, when the day is one. */
  occasion: Record<Lang, string> | null;
  reading: AppWater["reading"];
  /** The sheet's kept name, "patras/<day>.png", relative to the documents folder (src/store/kept.ts). */
  imageUri: KeptName | null;
  shared: boolean;
  /** The words made that morning, kept with the sheet. Shown to its owner only. */
  sankalp: string;
};

export type MarkInput = {
  at: Date;
  timeZone: string;
  water: GhatId;
  /** The tithi's name in both editions, so either language prints its own. */
  tithi: Record<Lang, string>;
  /** The day's occasion for this water in both editions, when the day is one. */
  occasion: Record<Lang, string> | null;
  reading: AppWater["reading"];
  /** The profile's sankalp as it stands when the mark begins. */
  sankalp: string;
};

/**
 * One Patra per local calendar day, judged in the phone's zone when the mark begins.
 * A second sitting that day returns the existing entry, even after travel.
 */
export function recordMark(
  entries: PatraEntry[],
  input: MarkInput,
): { entries: PatraEntry[]; entry: PatraEntry; isNew: boolean } {
  const day = localDay(input.at, input.timeZone);
  const existing = entries.find((e) => e.day === day);
  if (existing) return { entries, entry: existing, isNew: false };
  const entry: PatraEntry = {
    day,
    water: input.water,
    madeAt: input.at.toISOString(),
    timeZone: input.timeZone,
    morningNo: entries.length + 1,
    tithi: input.tithi,
    occasion: input.occasion,
    reading: input.reading,
    imageUri: null,
    shared: false,
    sankalp: input.sankalp,
  };
  return { entries: [...entries, entry], entry, isNew: true };
}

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
