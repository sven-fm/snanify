/* The mornings in a row, from the shelf. Every count here is a plain count of
   local days that hold a Patra: the run that is still live, the longest run,
   the last seven days, the next named count and this month's days. Days are
   civil "YYYY-MM-DD" strings, stepped at noon UTC so no zone and no month or
   year end can move them. */

/** The named counts of mornings, in order. */
export const COUNTS = [11, 21, 40, 108] as const;

/** A civil day moved by n days. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}

/** 0 for Sunday to 6 for Saturday, for a civil day. */
export function weekday(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
}

type Dated = { day: string };

export type Chain = {
  /** Every morning on the shelf. */
  total: number;
  /** Today holds a Patra. */
  todayDone: boolean;
  /** The consecutive days with a Patra ending today, or ending yesterday while today is still open; otherwise 0. */
  run: number;
  /** The most consecutive days with a Patra, ever. */
  longest: number;
  /** The last seven days, oldest first, ending today. */
  week: { day: string; done: boolean }[];
  /** The next named count above the total, and the mornings left to it; null past the last. */
  next: { at: number; left: number } | null;
};

export function chain(entries: readonly Dated[], today: string): Chain {
  const days = new Set(entries.map((e) => e.day));
  const todayDone = days.has(today);

  let run = 0;
  let at = todayDone ? today : addDays(today, -1);
  while (days.has(at)) {
    run += 1;
    at = addDays(at, -1);
  }

  const sorted = [...days].sort();
  let longest = 0;
  let current = 0;
  for (let i = 0; i < sorted.length; i++) {
    current = i > 0 && addDays(sorted[i - 1], 1) === sorted[i] ? current + 1 : 1;
    longest = Math.max(longest, current);
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, done: days.has(day) };
  });

  const total = days.size;
  const target = COUNTS.find((c) => c > total);
  return { total, todayDone, run, longest, week, next: target ? { at: target, left: target - total } : null };
}

/** The morning just recorded is one of the named counts. */
export function isNamedCount(morningNo: number | null): boolean {
  return morningNo !== null && (COUNTS as readonly number[]).includes(morningNo);
}

/** This month as weeks of seven, Sunday first, each cell a civil day or null outside the month. */
export function monthWeeks(today: string): (string | null)[][] {
  const first = `${today.slice(0, 7)}-01`;
  const cells: (string | null)[] = Array.from({ length: weekday(first) }, () => null);
  for (let day = first; day.slice(0, 7) === first.slice(0, 7); day = addDays(day, 1)) cells.push(day);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
