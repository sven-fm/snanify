import { OCCASIONS, type Occasion } from "@/content/muhurat";
import { namedOverMonthly } from "@/lib/local/facts";
import { horizonFrom, resolveOccasion, type ResolvedDate } from "@/lib/occasions";

/* The Muhurat tab's register, month by month (MuhuratIndex), as a pure list
   tested in node (tests/unit/almanac.test.ts). */

export type AlmanacMonth = { month: string; rows: { o: Occasion; dates: ResolvedDate[] }[] };

/**
 * The register, month by month, from today: each occasion under every month
 * it has a date in, recurring ones included, the empty months kept because
 * an almanac shows the quiet weeks too. A named day is listed once: where
 * Vaikuntha Ekadashi or Makar Sankranti falls on the month's own Ekadashi or
 * Sankranti, that date stays with the named row only (namedOverMonthly, as
 * the app's 60-day list does).
 */
export function almanac(now: Date): { from: string; out: AlmanacMonth[] } {
  const { from, to } = horizonFrom(now);
  const dated = namedOverMonthly(OCCASIONS.flatMap((occasion) => resolveOccasion(occasion, from, to).map((resolved) => ({ occasion, resolved }))));
  const resolved = OCCASIONS.map((o) => ({ o, dates: dated.filter((d) => d.occasion === o).map((d) => d.resolved) }));
  const out: AlmanacMonth[] = [];
  let [y, m] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  while (y < ty || (y === ty && m <= tm)) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const rows = resolved
      .map(({ o, dates }) => ({ o, dates: dates.filter((d) => d.date.startsWith(key) || (d.to ?? "").startsWith(key)) }))
      .filter((r) => r.dates.length > 0)
      .sort((a, b) => a.dates[0].date.localeCompare(b.dates[0].date));
    out.push({ month: key, rows });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return { from, out };
}
