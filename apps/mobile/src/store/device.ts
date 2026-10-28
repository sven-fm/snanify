import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { localDay } from "~/store/day";

/** Exactly two distinct days opened. */
export function isSecondSession(sessions: string[]): boolean {
  return new Set(sessions).size === 2;
}

type DeviceStore = {
  id: string;
  firstOpenAt: string;
  /** Local days on which the app was opened. */
  sessions: string[];
  consent: boolean;
  noteOpen: (at: Date, timeZone: string) => void;
  setConsent: (consent: boolean) => void;
};

export const useDevice = create<DeviceStore>()(
  persist(
    (set, get) => ({
      // Minted once, after hydration, only when nothing was saved (see onRehydrateStorage).
      id: "",
      firstOpenAt: "",
      sessions: [],
      consent: false,
      noteOpen: (at, timeZone) => {
        const day = localDay(at, timeZone);
        if (!get().sessions.includes(day)) set({ sessions: [...get().sessions, day] });
      },
      setConsent: (consent) => set({ consent }),
    }),
    {
      name: "snanify.device",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state && !state.id) {
          useDevice.setState({ id: Crypto.randomUUID(), firstOpenAt: new Date().toISOString() });
        }
      },
    },
  ),
);
