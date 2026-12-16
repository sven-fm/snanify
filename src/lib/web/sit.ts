import type { GhatId } from "@/content/muhurat";
import { getGhat } from "@/content/rivers";
import { waterName } from "@/content/names";
import { distanceLine, readingWords } from "@/content/app";
import type { AppRivers } from "@/lib/app-rivers";
import { greatCircleKm } from "@/lib/distance";
import { istToday, readingFor, setupComplete, sittingWater, type Profile } from "@/lib/local";
import type { Lang } from "@/lib/locales";
import { GAUGE_BY_SLUG, type FlowBand } from "@/lib/riverdata";
import type { AudioState } from "./sound";
import { startHref } from "./start-path";

/* The sitting at /sit, as plain decisions: where the visitor goes, whether
   the snan can begin without a tap, and the reading the sitting shows. The
   page and its client island hold the React; this file holds the rules, so
   tests/unit/sit.test.ts can hold them to the letter. */

const isWater = (w: string | null): w is GhatId => w !== null && sittingWater(w, null) === w;

/**
 * Where /sit sends this visitor. A sheet that is not set up goes to /start,
 * carrying a valid `?water=` and the way back here. A set-up sheet sits; a
 * valid `?water=` wins for this sitting only, through `sittingWater`, and the
 * profile's own water is never changed.
 */
export function sitRoute(input: {
  profile: Profile | null;
  water: string | null;
  lang: Lang;
}): { go: "start"; href: string } | { go: "sit"; water: GhatId } {
  const { profile, water, lang } = input;
  const ready = profile !== null && setupComplete(profile);
  const sitAt = ready ? sittingWater(water, profile.water) : null;
  if (!ready || !sitAt) {
    return { go: "start", href: startHref(lang, { ...(isWater(water) ? { water } : {}), then: "sit" }) };
  }
  return { go: "sit", water: sitAt };
}

/**
 * Whether the snan begins at once. With the sound off, or a context a tap
 * already opened, there is nothing to unlock. Otherwise the ready screen
 * shows its one press, and that tap opens the sound.
 */
export function startsAtOnce(input: { soundOn: boolean; audio: AudioState }): boolean {
  return !input.soundOn || input.audio === "running";
}

/** The reading as the sitting prints it. */
export type SitReading = {
  water: string;
  ghat: string;
  city: string;
  /** The morning's percentile and band; null on the week's usual flow. */
  percentile: number | null;
  band: FlowBand | null;
  /** "797 m³/s, higher than on 86% of days this time of year", or the usual-flow figure. */
  figure: string;
  /** "11,402 km from you", or null without a place. */
  distance: string | null;
};

/**
 * The sitting's `reading` prop: the feed's reading for this water through
 * `readingFor` (a stale or missing figure is dated or falls to the usual
 * flow, never shown as today's), in the app's words.
 */
export function readingProps(
  rivers: AppRivers | null,
  water: GhatId,
  place: Profile["place"],
  lang: Lang,
  now: Date = new Date(),
): SitReading {
  const ghat = getGhat(water);
  const names = {
    river: ghat ? waterName(ghat, "river", lang) : water,
    city: ghat ? waterName(ghat, "city", lang) : "",
  };
  const { reading, offline } = readingFor(rivers, null, water, istToday(now), now);
  const words = readingWords(reading, names, lang, offline);
  const km = place ? greatCircleKm([place.lat, place.lon], GAUGE_BY_SLUG[water].ghat) : null;
  return {
    water: names.river,
    ghat: ghat ? waterName(ghat, "ghat", lang) : "",
    city: names.city,
    percentile: words.percentile,
    band: words.band,
    figure: words.figure,
    distance: km === null ? null : distanceLine(km, lang),
  };
}
