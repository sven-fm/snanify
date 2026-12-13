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

/** The app's appearance: day, night, or null to follow the phone. */
export type ThemeChoice = "light" | "dark" | null;

type SettingsStore = {
  /** null follows the phone. */
  lang: Lang | null;
  /** null follows the phone. */
  theme: ThemeChoice;
  reminders: ReminderSettings;
  /** The after-snan screen has asked for reminders once; it never asks again. */
  remindersAsked: boolean;
  /** The bell in the sitting. On unless the person turns it off. */
  sound: boolean;
  setLang: (lang: Lang | null) => void;
  setTheme: (theme: ThemeChoice) => void;
  setReminders: (patch: Partial<ReminderSettings>) => void;
  setRemindersAsked: () => void;
  setSound: (sound: boolean) => void;
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set, get) => ({
      lang: null,
      theme: null,
      reminders: DEFAULT_REMINDERS,
      remindersAsked: false,
      sound: true,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setReminders: (patch) => set({ reminders: { ...get().reminders, ...patch } }),
      setRemindersAsked: () => set({ remindersAsked: true }),
      setSound: (sound) => set({ sound }),
    }),
    {
      name: "snanify.settings",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // A key added to the defaults later still reaches a phone that saved an older shape.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SettingsStore>;
        // Anything but day or night, an older phone's missing key included, follows the phone.
        const theme = p.theme === "light" || p.theme === "dark" ? p.theme : null;
        // A phone that saved before the bell existed keeps it on.
        const sound = typeof p.sound === "boolean" ? p.sound : true;
        return { ...current, ...p, theme, sound, reminders: { ...DEFAULT_REMINDERS, ...p.reminders } };
      },
    },
  ),
);
