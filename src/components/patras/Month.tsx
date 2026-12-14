import { PATRAS, monthName, monthWeeks, type Lang } from "@/shared/app";

/* This month on the Patras tab, under the counts (apps/mobile/src/patras/Month.tsx):
   the weekday initials, Sunday first, over seven columns of small squares. A
   day with a Patra is filled sindoor, today stands outlined in ink, every
   other day of the month is paper with a rule. Seven 26px squares with 6
   between take 218px of the 358 column. */

export function Month({ days, today, lang }: { days: ReadonlySet<string>; today: string; lang: Lang }) {
  const copy = PATRAS[lang];
  const weeks = monthWeeks(today);
  const month = today.slice(0, 7);
  const n = [...days].filter((d) => d.startsWith(month)).length;
  const label = (n === 1 ? copy.monthOne : copy.month).replace("{month}", monthName(today, lang)).replace("{n}", String(n));

  return (
    <div role="img" aria-label={label} data-month className="mt-4 flex flex-col gap-1.5">
      <div className="flex gap-1.5" aria-hidden="true">
        {copy.weekdays.map((w, i) => (
          <span key={i} className="w-[26px] text-center text-[0.6875rem] leading-[1.3] font-bold text-ink2">
            {w}
          </span>
        ))}
      </div>
      {weeks.map((week, i) => (
        <div key={i} className="flex gap-1.5" aria-hidden="true">
          {week.map((day, j) => {
            if (!day) return <span key={j} className="h-[26px] w-[26px]" />;
            const done = days.has(day);
            const isToday = day === today;
            return (
              <span
                key={day}
                data-day={done ? "done" : "open"}
                className={`h-[26px] w-[26px] ${isToday ? "border-2 border-ink" : done ? "border border-sindoor" : "border border-rule"} ${
                  done ? "bg-sindoor" : "bg-paper"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
