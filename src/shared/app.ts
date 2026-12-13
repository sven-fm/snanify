// The one list of the site's modules the phone app imports. Everything here is pure
// TypeScript: no server-only, next/*, node:*, react or database import is reachable from
// this file. tests/unit/app-boundary.test.ts walks the graph and fails when that drifts.
export { SITTING, BREATH, LIMB_ORDER, TOTAL_SECONDS, type Limb } from "@/lib/sitting-plan";
export {
  step,
  INITIAL,
  progress,
  remaining,
  partNumber,
  type SittingState,
  type SittingEvent,
  type Phase,
} from "@/lib/sitting-machine";
export { gaugeModel, type GaugeModel } from "@/lib/gauge";
export { flowContent } from "@/content/flow";
export { PALETTE, GAUGE_FILLS, NIGHT_RIVER, STILLNESS, STILLNESS_INK } from "@/lib/palette";
export { breathCount, stillCount, OUT as STILL_FADE_OUT, IN as STILL_FADE_IN } from "@/lib/countdown";
export { LIMITS } from "@/lib/limits";
export { PRAYERS, PRAYER_BY_ID, prayersFor } from "@/content/prayers";
export { RIVERS, getGhat, type Ghat } from "@/content/rivers";
export { CITIES, type City } from "@/content/cities";
export { greatCircleKm } from "@/lib/distance";
export {
  readTithi,
  readNakshatra,
  readPhase,
  moonEvents,
  AYANAMSAS,
  type TithiReading,
  type NakshatraReading,
  type PhaseReading,
  type PhaseName,
  type Paksha,
  type BoundaryState,
  type AyanamsaId,
} from "@/lib/sky";
export { resolveAll, resolveOccasion, sayResolvedShort, type ResolvedDate } from "@/lib/occasions";
export { OCCASIONS, WINDOWS, GHAT_BY_ID, type Occasion, type GhatId } from "@/content/muhurat";
export { cityDay, type CityDay } from "@/lib/city-day";
export { ordinal } from "@/lib/ordinal";
export { nthMorning } from "@/lib/mornings";
export { waveRows, sunPath, horizonSun } from "@/lib/river-geometry";
export { closingRiver, closingRiverShapes, type ClosingRiverShapes } from "@/lib/engraving";
export { zonePlace, timeAtPlace } from "@/lib/zone-place";
export type { FlowBand, LiveSnapshot, Discharge, SeasonalNormal } from "@/lib/riverdata";
export { seasonalNormal, istDate, GAUGE_BY_SLUG } from "@/lib/riverdata";
export { setupContent } from "@/content/setup";
export { todayContent } from "@/content/today";
export type { Lang } from "@/lib/locales";
