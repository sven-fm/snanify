import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppRivers } from "@/lib/app-rivers";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type RiversStore = {
  /** The last feed that arrived whole. Persisted. */
  feed: AppRivers | null;
  /** Epoch ms of the last good fetch. Persisted. */
  fetchedAt: number;
  /** This session's live feed. Not persisted, shared by every useRivers consumer. */
  live: AppRivers | null;
  /** Epoch ms of the last try, failed or not. Not persisted. */
  triedAt: number;
  keep: (feed: AppRivers, at: number) => void;
  setLive: (feed: AppRivers) => void;
  tried: (at: number) => void;
};

export const useRiversCache = create<RiversStore>()(
  persist(
    (set) => ({
      feed: null,
      fetchedAt: 0,
      live: null,
      triedAt: 0,
      keep: (feed, at) => set({ feed, fetchedAt: at, live: feed }),
      setLive: (live) => set({ live }),
      tried: (triedAt) => set({ triedAt }),
    }),
    {
      name: "snanify.rivers",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ feed: s.feed, fetchedAt: s.fetchedAt }),
    },
  ),
);
