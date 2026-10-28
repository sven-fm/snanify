import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppRivers } from "@/lib/app-rivers";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type RiversStore = {
  /** The last feed that arrived whole. */
  feed: AppRivers | null;
  /** Epoch ms of the last good fetch. */
  fetchedAt: number;
  keep: (feed: AppRivers, at: number) => void;
};

export const useRiversCache = create<RiversStore>()(
  persist(
    (set) => ({
      feed: null,
      fetchedAt: 0,
      keep: (feed, at) => set({ feed, fetchedAt: at }),
    }),
    { name: "snanify.rivers", version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
