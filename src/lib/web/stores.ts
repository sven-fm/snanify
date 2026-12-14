import {
  EMPTY_PROFILE,
  DEFAULT_SETTINGS,
  STORE_KEYS,
  STORE_VERSIONS,
  cleanPatch,
  mergeSettings,
  recordMark,
  setupComplete,
  type KeptName,
  type MarkInput,
  type PatraEntry,
  type Profile,
  type ReminderSettings,
  type SettingsData,
} from "@/lib/local";
import { localStore, useStored } from "./store";

/* The app's three stores in the browser, under the app's keys and versions,
   and one web-only store for the notes the site shows once. The actions are
   the app's zustand actions, the same bodies over localStorage. */

const isObject = (s: unknown): s is Record<string, unknown> => !!s && typeof s === "object" && !Array.isArray(s);
const strOrNull = (v: unknown): string | null => (typeof v === "string" ? v : null);

function parseProfile(s: unknown): Profile {
  if (!isObject(s)) return EMPTY_PROFILE;
  const place = isObject(s.place) && typeof s.place.lat === "number" && typeof s.place.lon === "number" ? (s.place as Profile["place"]) : null;
  return {
    place,
    water: strOrNull(s.water) as Profile["water"],
    prayerId: strOrNull(s.prayerId),
    names: Array.isArray(s.names) ? s.names.filter((n): n is string => typeof n === "string") : [],
    photoUri: strOrNull(s.photoUri) as KeptName | null,
    sankalp: typeof s.sankalp === "string" ? s.sankalp : "",
  };
}

type PatrasState = { entries: PatraEntry[] };
const NO_PATRAS: PatrasState = { entries: [] };

function parsePatras(s: unknown): PatrasState {
  if (!isObject(s) || !Array.isArray(s.entries)) return NO_PATRAS;
  return { entries: s.entries.filter((e): e is PatraEntry => isObject(e) && typeof e.day === "string") };
}

export type WebFlags = {
  /** The line about the app after the first mark has been shown. */
  appNoteShown: boolean;
  /** Settings has said once that this browser keeps nothing. */
  storageNoticeSeen: boolean;
};
const WEB_DEFAULTS: WebFlags = { appNoteShown: false, storageNoticeSeen: false };

function parseWeb(s: unknown): WebFlags {
  if (!isObject(s)) return WEB_DEFAULTS;
  return { appNoteShown: s.appNoteShown === true, storageNoticeSeen: s.storageNoticeSeen === true };
}

export const profileStore = localStore(STORE_KEYS.profile, STORE_VERSIONS.profile, parseProfile, EMPTY_PROFILE);
export const patrasStore = localStore(STORE_KEYS.patras, STORE_VERSIONS.patras, parsePatras, NO_PATRAS);
export const settingsStore = localStore(STORE_KEYS.settings, STORE_VERSIONS.settings, mergeSettings, DEFAULT_SETTINGS);
export const webStore = localStore("snanify.web", 1, parseWeb, WEB_DEFAULTS);

export function updateProfile(patch: Partial<Profile>): void {
  profileStore.write({ ...profileStore.read(), ...cleanPatch(patch) });
}

export function resetProfile(): void {
  profileStore.write({ ...EMPTY_PROFILE });
}

/** One Patra per local day: a second mark the same day returns the day's entry. */
export function markDay(input: MarkInput): { entry: PatraEntry; isNew: boolean } {
  const r = recordMark(patrasStore.read().entries, input);
  if (r.isNew) patrasStore.write({ entries: r.entries });
  return { entry: r.entry, isNew: r.isNew };
}

function patchEntry(day: string, patch: Partial<PatraEntry>): void {
  const { entries } = patrasStore.read();
  if (!entries.some((e) => e.day === day)) return;
  patrasStore.write({ entries: entries.map((e) => (e.day === day ? { ...e, ...patch } : e)) });
}

export function setImage(day: string, name: KeptName): void {
  patchEntry(day, { imageUri: name });
}

export function markShared(day: string): void {
  patchEntry(day, { shared: true });
}

export function setSettings(patch: Partial<SettingsData>): void {
  settingsStore.write(mergeSettings({ ...settingsStore.read(), ...patch }));
}

export function setReminders(patch: Partial<ReminderSettings>): void {
  setSettings({ reminders: { ...settingsStore.read().reminders, ...patch } });
}

export function setWeb(patch: Partial<WebFlags>): void {
  webStore.write({ ...webStore.read(), ...patch });
}

/* Each hook is null on the server and in the hydrating render. */

export function useProfile(): Profile | null {
  return useStored(profileStore);
}

export function usePatras(): PatraEntry[] | null {
  return useStored(patrasStore)?.entries ?? null;
}

export function useSettings(): SettingsData | null {
  return useStored(settingsStore);
}

export function useWeb(): WebFlags | null {
  return useStored(webStore);
}

/** Whether the sheet is set up; null until the browser has been read. */
export function useSetUp(): boolean | null {
  const profile = useProfile();
  return profile === null ? null : setupComplete(profile);
}
