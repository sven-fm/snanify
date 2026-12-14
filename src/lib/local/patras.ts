import type { GhatId } from "@/content/muhurat";
import type { AppWater } from "@/lib/app-rivers";
import type { Lang } from "@/lib/locales";
import { localDay } from "./day";
import type { KeptName } from "./kept-names";

/* The shelf of Patras, one entry a morning. The phone keeps it in a zustand
   store (apps/mobile/src/store/patras.ts), the website in localStorage; both
   hold `{ entries: PatraEntry[] }` under "snanify.patras". */

export type PatraEntry = {
  day: string;
  water: GhatId;
  madeAt: string;
  timeZone: string;
  morningNo: number;
  /** The tithi's name in both editions, so either language prints its own. */
  tithi: Record<Lang, string>;
  /** The day's occasion for this water in both editions, when the day is one. */
  occasion: Record<Lang, string> | null;
  reading: AppWater["reading"];
  /** The sheet's kept name, "patras/<day>.png", relative to the documents folder (src/lib/local/kept-names.ts). */
  imageUri: KeptName | null;
  shared: boolean;
  /** The words made that morning, kept with the sheet. Shown to its owner only. */
  sankalp: string;
};

export type MarkInput = {
  at: Date;
  timeZone: string;
  water: GhatId;
  /** The tithi's name in both editions, so either language prints its own. */
  tithi: Record<Lang, string>;
  /** The day's occasion for this water in both editions, when the day is one. */
  occasion: Record<Lang, string> | null;
  reading: AppWater["reading"];
  /** The profile's sankalp as it stands when the mark begins. */
  sankalp: string;
};

/**
 * One Patra per local calendar day, judged in the phone's zone when the mark begins.
 * A second sitting that day returns the existing entry, even after travel.
 */
export function recordMark(
  entries: PatraEntry[],
  input: MarkInput,
): { entries: PatraEntry[]; entry: PatraEntry; isNew: boolean } {
  const day = localDay(input.at, input.timeZone);
  const existing = entries.find((e) => e.day === day);
  if (existing) return { entries, entry: existing, isNew: false };
  const entry: PatraEntry = {
    day,
    water: input.water,
    madeAt: input.at.toISOString(),
    timeZone: input.timeZone,
    morningNo: entries.length + 1,
    tithi: input.tithi,
    occasion: input.occasion,
    reading: input.reading,
    imageUri: null,
    shared: false,
    sankalp: input.sankalp,
  };
  return { entries: [...entries, entry], entry, isNew: true };
}
