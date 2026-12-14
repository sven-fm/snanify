import { PATRAS, SNAN, weekLines, weekday, type Chain, type Lang } from "@/shared/app";

/* The week on the Snan tab (apps/mobile/src/patras/Week.tsx): seven small
   squares for the last seven days ending today, each with its weekday's
   initial under it. A day with a Patra is filled sindoor; today stands
   outlined in ink until its snan is done; the other days are paper with a
   rule. Beside them one or two short lines (weekLines): what a square is
   before a run begins, then the run and the one thing to do for the next. */

export function Week({ chain, lang }: { chain: Chain; lang: Lang }) {
  const initials = PATRAS[lang].weekdays;
  const lines = weekLines(chain, lang);
  const done = chain.week.filter((d) => d.done).length;

  return (
    <div className="mt-4 flex min-h-[44px] items-center gap-3">
      <div role="img" aria-label={SNAN[lang].tab.week.replace("{n}", String(done))} className="flex shrink-0 gap-1">
        {chain.week.map((d, i) => {
          const today = i === chain.week.length - 1;
          const fill = d.done ? "border border-sindoor bg-sindoor" : today ? "border-2 border-ink bg-paper" : "border border-rule bg-paper";
          return (
            <span key={d.day} className="flex flex-col items-center gap-[3px]">
              <span data-week={d.done ? "done" : "open"} className={`block h-[22px] w-[22px] ${fill}`} />
              <span className={`text-[0.6875rem] font-bold leading-[1.3] ${today ? "text-ink" : "text-ink2"}`}>
                {initials[weekday(d.day)]}
              </span>
            </span>
          );
        })}
      </div>
      {lines.length > 0 ? (
        <div className="min-w-0 flex-1">
          {lines.map((line) => (
            <p key={line} className="text-[0.875rem] leading-[1.4] text-ink">
              {line}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
