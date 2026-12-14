import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_REMINDERS, mergeSettings, type SettingsData } from "@/shared/app";

/* The settings' shape, their defaults and the merge moved to
   src/lib/local/settings.ts, one definition for the phone and the site. This
   file keeps the app's import path and the phone's store. */

export { DEFAULT_REMINDERS, type ReminderSettings, type ThemeChoice } from "@/shared/app";

type SettingsStore = SettingsData & {
  setLang: (lang: SettingsData["lang"]) => void;
  setTheme: (theme: SettingsData["theme"]) => void;
  setReminders: (patch: Partial<SettingsData["reminders"]>) => void;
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
      // What the phone saved wins over the state in hand; mergeSettings settles the theme, the bell and the reminders.
      merge: (persisted, current) => {
        const { theme, sound, reminders } = mergeSettings(persisted);
        return { ...current, ...(persisted as Partial<SettingsStore> | undefined), theme, sound, reminders };
      },
    },
  ),
);
