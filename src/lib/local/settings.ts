import type { Lang } from "@/lib/locales";

/* The person's settings. The phone keeps them in a zustand store
   (apps/mobile/src/store/settings.ts), the website in localStorage; both hold
   this shape under "snanify.settings" and read it through `mergeSettings`. */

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

export type SettingsData = {
  /** null follows the phone. */
  lang: Lang | null;
  /** null follows the phone. */
  theme: ThemeChoice;
  reminders: ReminderSettings;
  /** The after-snan screen has asked for reminders once; it never asks again. */
  remindersAsked: boolean;
  /** The bell in the sitting. On unless the person turns it off. */
  sound: boolean;
};

export const DEFAULT_SETTINGS: SettingsData = {
  lang: null,
  theme: null,
  reminders: DEFAULT_REMINDERS,
  remindersAsked: false,
  sound: true,
};

/** A key added to the defaults later still reaches a phone that saved an older shape. */
export function mergeSettings(persisted: unknown): SettingsData {
  const p = (persisted ?? {}) as Partial<SettingsData>;
  // Anything but day or night, an older phone's missing key included, follows the phone.
  const theme = p.theme === "light" || p.theme === "dark" ? p.theme : null;
  // A phone that saved before the bell existed keeps it on.
  const sound = typeof p.sound === "boolean" ? p.sound : true;
  return { ...DEFAULT_SETTINGS, ...p, theme, sound, reminders: { ...DEFAULT_REMINDERS, ...p.reminders } };
}
