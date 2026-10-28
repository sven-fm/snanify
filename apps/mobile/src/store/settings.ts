import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Lang } from "@/shared/app";

export type ReminderSettings = {
  daily: boolean;
  dailyAt: "brahma" | { hour: number; minute: number };
  riverDays: boolean;
  moon: boolean;
  ekadashi: boolean;
  festivals: boolean;
};

export const DEFAULT_REMINDERS: ReminderSettings = {
  daily: true,
  dailyAt: "brahma",
  riverDays: true,
  moon: true,
  ekadashi: false,
  festivals: true,
};

type SettingsStore = {
  /** null follows the phone. */
  lang: Lang | null;
  reminders: ReminderSettings;
  setLang: (lang: Lang | null) => void;
  setReminders: (patch: Partial<ReminderSettings>) => void;
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set, get) => ({
      lang: null,
      reminders: DEFAULT_REMINDERS,
      setLang: (lang) => set({ lang }),
      setReminders: (patch) => set({ reminders: { ...get().reminders, ...patch } }),
    }),
    {
      name: "snanify.settings",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // A key added to the defaults later still reaches a phone that saved an older shape.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SettingsStore>;
        return { ...current, ...p, reminders: { ...DEFAULT_REMINDERS, ...p.reminders } };
      },
    },
  ),
);
