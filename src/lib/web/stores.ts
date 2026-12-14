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
import { isDayParam } from "./patras";
import type { FlowBand } from "@/lib/riverdata";
import { isKnownPrayer, isKnownWater } from "./known";

/* The app's three stores in the browser, under the app's keys and versions,
   and one web-only store for the notes the site shows once. The actions are
   the app's zustand actions, the same bodies over localStorage. */

const isObject = (s: unknown): s is Record<string, unknown> => !!s && typeof s === "object" && !Array.isArray(s);
const strOrNull = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** A stored place, or null unless it carries two numbers. The boot script
    applies the same test before it stamps data-setup (src/lib/web/boot.ts). */
function parsePlace(v: unknown): Profile["place"] {
  if (!isObject(v) || !isNum(v.lat) || !isNum(v.lon)) return null;
  return {
    lat: v.lat,
    lon: v.lon,
    label: typeof v.label === "string" ? v.label : "",
    source: v.source === "gps" ? "gps" : "city",
    ...(typeof v.citySlug === "string" ? { citySlug: v.citySlug } : {}),
  };
}

/** Every field checked, every unknown water or prayer read as unchosen, so a
    hand-edited or stale value can never reach the river or the sheet. */
export function parseProfile(s: unknown): Profile {
  if (!isObject(s)) return EMPTY_PROFILE;
  return {
    place: parsePlace(s.place),
    water: isKnownWater(s.water) ? s.water : null,
    prayerId: isKnownPrayer(s.prayerId) ? s.prayerId : null,
    names: Array.isArray(s.names) ? s.names.filter((n): n is string => typeof n === "string") : [],
    photoUri: strOrNull(s.photoUri) as KeptName | null,
    sankalp: typeof s.sankalp === "string" ? s.sankalp : "",
  };
}

type PatrasState = { entries: PatraEntry[] };
const NO_PATRAS: PatrasState = { entries: [] };

const isBilingual = (v: unknown): v is Record<"en" | "hi", string> =>
  isObject(v) && typeof v.en === "string" && typeof v.hi === "string";

const BANDS: readonly string[] = ["slack", "low", "usual", "full", "spate"] satisfies FlowBand[];

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function isReading(r: unknown): r is PatraEntry["reading"] {
  if (!isObject(r) || !isNum(r.cumecs)) return false;
  if (r.kind === "normal") return typeof r.forDate === "string";
  return (
    r.kind === "modelled" &&
    typeof r.modelledFor === "string" &&
    isNum(r.percentile) &&
    typeof r.band === "string" &&
    BANDS.includes(r.band) &&
    Array.isArray(r.series) &&
    r.series.every((p) => isObject(p) && typeof p.date === "string" && isNum(p.cumecs))
  );
}

/** One kept sheet, or null unless it has a real day, a morning number, a known water and a readable figure. */
function parseEntry(e: unknown): PatraEntry | null {
  if (!isObject(e)) return null;
  if (typeof e.day !== "string" || !isDayParam(e.day)) return null;
  if (typeof e.morningNo !== "number" || !Number.isInteger(e.morningNo) || e.morningNo < 1) return null;
  if (!isKnownWater(e.water)) return null;
  // The day's figure is the sheet's evidence: an entry without a readable one is dropped, never given an invented figure.
  if (!isReading(e.reading)) return null;
  const reading = e.reading;
  return {
    day: e.day,
    water: e.water,
    madeAt: typeof e.madeAt === "string" ? e.madeAt : `${e.day}T00:00:00.000Z`,
    timeZone: typeof e.timeZone === "string" ? e.timeZone : "UTC",
    morningNo: e.morningNo,
    tithi: isBilingual(e.tithi) ? e.tithi : { en: "", hi: "" },
    occasion: isBilingual(e.occasion) ? e.occasion : null,
    reading: reading.kind === "modelled" ? { ...reading, stale: reading.stale === true } : reading,
    imageUri: strOrNull(e.imageUri) as KeptName | null,
    shared: e.shared === true,
    sankalp: typeof e.sankalp === "string" ? e.sankalp : "",
  };
}

export function parsePatras(s: unknown): PatrasState {
  if (!isObject(s) || !Array.isArray(s.entries)) return NO_PATRAS;
  return { entries: s.entries.map(parseEntry).filter((e): e is PatraEntry => e !== null) };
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
