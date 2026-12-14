import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { setOccasionCache, type ResolvedDate } from "@/shared/app";

/* The occasion dates the phone needs: worked out by src/lib/local/dates.ts,
   one definition for the phone and the site, and kept here on the phone so a
   cold open at six in the morning reads them rather than the sky. Only
   today's keys in India are kept. */

export { CARD_DAYS, datedOccasions, type DatedOccasion } from "@/shared/app";

type DatesStore = {
  /** `istDay|water|days` to the dates in that window. Only today's keys are kept. */
  entries: Record<string, ResolvedDate[]>;
  put: (key: string, dates: ResolvedDate[]) => void;
};

export const useOccasionDates = create<DatesStore>()(
  persist(
    (set, get) => ({
      entries: {},
      put: (key, dates) => {
        const day = key.split("|")[0];
        const kept = Object.fromEntries(Object.entries(get().entries).filter(([k]) => k.startsWith(`${day}|`)));
        set({ entries: { ...kept, [key]: dates } });
      },
    }),
    { name: "snanify.occasion-dates", version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/* The shared code keeps its dates in this store from the moment the app loads this file. */
setOccasionCache({
  get: (key) => useOccasionDates.getState().entries[key],
  put: (key, dates) => useOccasionDates.getState().put(key, dates),
});
