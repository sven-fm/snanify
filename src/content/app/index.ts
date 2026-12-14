/* The app's copy tables, one definition for the phone and the site. The app
   reads them through src/shared/app.ts; a web page imports the one it needs. */

export { TABS, type TabKey } from "./tabs";
export {
  SNAN,
  sittingCopy,
  flowFigure,
  distanceLine,
  morningWords,
  inARowLine,
  todayMakesLine,
  tomorrowMakesLine,
  weekLines,
  nextCountLine,
  markCountLine,
  headline,
  readingWords,
  shortDate,
  type ReadingWords,
} from "./snan";
export { ONBOARDING } from "./onboarding";
export { WELCOME, PROOF_IS_PLACEHOLDER } from "./welcome";
export { PATRA } from "./patra";
export { PATRAS } from "./patras";
export { SHARE } from "./share";
export { RIVERS_COPY, rowWord, percentileWords, flowLabel, waterWord } from "./rivers";
export { MUHURAT } from "./muhurat";
export { REMINDERS, fill, afterSnanWords } from "./reminders";
export { SITTING_SOUND } from "./sitting-sound";
export { PANCHANG } from "./panchang";
