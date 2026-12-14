"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PATRAS, SNAN, chain, counts, groupByMonth, localDay, type Lang, type PatraEntry } from "@/shared/app";
import { localePath } from "@/lib/locales";
import { usePatras } from "@/lib/web/stores";
import { buttonClass } from "@/components/ui";
import { Month } from "./Month";
import { Row } from "./Row";

/* The Patras tab's shelf (apps/mobile/src/patras/PatrasScreen.tsx), read from
   this browser's own store: the counts, this month's squares, then every
   morning by month, newest first. The server and the hydrating render hold an
   empty frame of the shelf's height; the shelf fills it once the store is
   read, so nothing above it moves. An empty shelf says when the first Patra
   arrives and offers the one press, the snan itself. */

function zone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** The counts, and a fourth cell for the mornings in a row from two. */
function Stats({ entries, run, lang }: { entries: PatraEntry[]; run: number; lang: Lang }) {
  const labels = PATRAS[lang].stats;
  const c = counts(entries);
  const cells = [
    { n: c.mornings, label: labels.mornings },
    { n: c.waters, label: labels.waters },
    { n: c.sent, label: labels.sent },
    ...(run >= 2 ? [{ n: run, label: labels.inARow }] : []),
  ];
  return (
    <dl data-stats className="mt-4 flex border-2 border-ink">
      {cells.map((cell) => (
        <div key={cell.label} className="flex min-w-0 flex-1 flex-col-reverse border-r-[1.5px] border-ink px-2.5 py-2 last:border-r-0">
          <dt className="text-[0.75rem] leading-[1.35] whitespace-nowrap text-ink2">{cell.label}</dt>
          <dd className="display text-[1.625rem] leading-[1.08] text-ink">{cell.n}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Shelf({ lang }: { lang: Lang }) {
  const entries = usePatras();
  const copy = PATRAS[lang];
  const today = useMemo(() => (entries ? localDay(new Date(), zone()) : ""), [entries]);
  const groups = useMemo(() => (entries ? groupByMonth(entries, lang) : []), [entries, lang]);
  const days = useMemo(() => new Set((entries ?? []).map((e) => e.day)), [entries]);

  // Before the store is read: the frame alone, the same on the server and in the hydrating render.
  if (entries === null) return <div data-shelf="loading" className="min-h-[60svh]" />;

  if (entries.length === 0) {
    return (
      <div data-shelf="empty" className="min-h-[60svh]">
        <p data-patras-empty className="mt-4 text-[0.9375rem] leading-[1.5] text-ink2">
          {copy.empty}
        </p>
        <div className="mt-8 mr-1.5">
          <Link href={localePath(lang, "/sit")} className={buttonClass("solid", "w-full")}>
            <span>{SNAN[lang].tab.begin}</span>
            <span aria-hidden="true" className="shrink-0">
              →
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const run = chain(entries, today).run;

  return (
    <div data-shelf="full" className="min-h-[60svh]">
      <Stats entries={entries} run={run} lang={lang} />
      <Month days={days} today={today} lang={lang} />
      {groups.map((g) => (
        <section key={g.month} className="mt-6">
          <h2 data-month-heading className="text-[0.8125rem] leading-[1.4] font-extrabold text-ink2">
            {g.month}
          </h2>
          <ul>
            {g.entries.map((e) => (
              <Row key={e.day} entry={e} lang={lang} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
