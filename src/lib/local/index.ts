/* The app's data shapes and pure logic, one definition for the phone and the
   site. Nothing here imports react, a store or a native module: the phone
   wraps these in zustand, the website in localStorage. */

export {
  EMPTY_PROFILE,
  cleanNames,
  cleanSankalp,
  setupComplete,
  cleanPatch,
  profileOf,
  type Profile,
} from "./profile";
export { recordMark, type PatraEntry, type MarkInput } from "./patras";
export {
  DEFAULT_REMINDERS,
  DEFAULT_SETTINGS,
  mergeSettings,
  type ReminderSettings,
  type ThemeChoice,
  type SettingsData,
} from "./settings";
export { localDay, addDays } from "./day";
export {
  sheetName,
  thumbName,
  portraitName,
  migrateSheetUri,
  migratePortraitUri,
  type KeptName,
} from "./kept-names";
export { STORE_KEYS, STORE_VERSIONS, readEnvelope, type Envelope } from "./envelope";
export { FEED_FRESH_MS, readingFor, istToday, type RiverReading } from "./reading";
export { SETUP_STEPS, type SetupStep } from "./setup-steps";
export {
  searchCities,
  cityLabel,
  nearestCity,
  placeFromGps,
  placeFromCity,
  placeLabel,
  placeFieldText,
  skyClock,
  type SkyClock,
  chosenCity,
  backupPlace,
} from "./place";
export { portraitWindow, type PortraitWindow } from "./portrait-window";
export { monthName, dayLabel, groupByMonth, counts } from "./group";
export { COUNTS, weekday, chain, isNamedCount, monthWeeks, type Chain } from "./chain";
export {
  CARD_DAYS,
  setOccasionCache,
  datedOccasions,
  type DatedOccasion,
  type OccasionCache,
} from "./dates";
export {
  planReminders,
  MAX_REMINDERS,
  EVENING,
  sayTime,
  atLocal,
  brahmaOn,
  tithiOf,
  listsWater,
  byWeight,
  kindsOf,
  occasionToday,
  type Reminder,
  type ReminderKind,
  type Place,
  type PlanInput,
} from "./reminders";
export { sayDay, nextOccasion, type NextOccasion, type NextOccasionInput } from "./next";
export {
  muhuratFacts,
  brahmaLine,
  upcomingRows,
  UPCOMING_DAYS,
  type Facts,
  type FactsInput,
  type UpcomingRow,
} from "./facts";
export { tithiNames } from "./tithi";
export { sittingWater } from "./water";
export {
  panchangFor,
  panchangKey,
  panchangKept,
  occasionOn,
  weekFrom,
  type DayPanchang,
  type PanchangInput,
} from "./panchang";
export {
  clockOn,
  tithiWords,
  tithiUntil,
  nakshatraShort,
  nakshatraWords,
  sunWords,
  litWords,
  sayLongDay,
  stepWords,
} from "./panchang-words";
export { refFor, appLink, shareLine, type ShareDay } from "./share-line";
export {
  TONE_VOLUME,
  cuesFor,
  riverLevel,
  holdWeight,
  breathWeight,
  type Tone,
  type Cue,
  type TouchWeight,
} from "./cues";
