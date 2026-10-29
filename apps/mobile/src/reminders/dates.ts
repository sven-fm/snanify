import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { istDate, OCCASIONS, resolveOccasion, type GhatId, type Occasion, type ResolvedDate } from "@/shared/app";

/* The occasion dates the phone needs, and only those: each window is resolved
   once per day in India, per water, over its own few weeks rather than the
   site's full year, and the answer is kept on the phone. A cold open at six in
   the morning reads the kept dates; the sky is worked out again only when the
   day in India has turned. The dates are the site's own resolver
   (src/lib/occasions.ts), checked against Drik Panchang. */

export type DatedOccasion = { occasion: Occasion; resolved: ResolvedDate };

/** The card on the Snan and Muhurat tabs and the day's occasion at the mark read this window. */
export const CARD_DAYS = 120;

const OCCASION_BY_SLUG = new Map(OCCASIONS.map((o) => [o.slug, o]));

type DatesStore = {
  /** `istDay|water|days` to the dates in that window. Only today's keys are kept. */
  entries: Record<string, ResolvedDate[]>;
  put: (key: string, dates: ResolvedDate[]) => void;
};

export const useOccasionDates = create<DatesStore>()(
  persist(
    (set, get) => ({
      entries: {},
      put: (key, dates) => {
        const day = key.split("|")[0];
        const kept = Object.fromEntries(Object.entries(get().entries).filter(([k]) => k.startsWith(`${day}|`)));
        set({ entries: { ...kept, [key]: dates } });
      },
    }),
    { name: "snanify.occasion-dates", version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

function shift(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}

/** Whether an occasion's months can touch the window at all. */
function mayFall(o: Occasion, from: string, to: string): boolean {
  const months = o.occurrence.months;
  if (months.length === 0) return true;
  return months[0] <= to.slice(0, 7) && months[months.length - 1] >= from.slice(0, 7);
}

/** Every occasion falling in [from, to], civil days in India, computed at this water. */
function resolveWindow(water: GhatId, from: string, to: string): ResolvedDate[] {
  return OCCASIONS.filter((o) => mayFall(o, from, to))
    .flatMap((o) => resolveOccasion(o, from, to, water))
    .filter((r) => r.date <= to && (r.to ?? r.date) >= from);
}

/**
 * The occasions with their dates from the day before today in India (so a
 * phone west of India still sees its own today) through `days` days on. A
 * window up to CARD_DAYS long is cut from the card's, so the sky is worked
 * out once a day per water, whoever asks first.
 */
export function datedOccasions(water: GhatId, now: Date, days: number = CARD_DAYS): DatedOccasion[] {
  const today = istDate(now);
  const from = shift(today, -1);
  const span = Math.max(days, CARD_DAYS);
  const key = `${today}|${water}|${span}`;
  let dates = useOccasionDates.getState().entries[key];
  if (!dates) {
    dates = resolveWindow(water, from, shift(from, span));
    useOccasionDates.getState().put(key, dates);
  }
  const to = shift(from, days);
  if (days < span) dates = dates.filter((r) => r.date <= to && (r.to ?? r.date) >= from);
  return dates.flatMap((resolved) => {
    const occasion = OCCASION_BY_SLUG.get(resolved.slug);
    return occasion ? [{ occasion, resolved }] : [];
  });
}
