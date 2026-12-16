"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Toggle } from "@/components/shell/Toggle";
import { QUIET_ROW } from "@/components/site/Reference";
import { MUHURAT, fill } from "@/content/app";
import { TABS_WEB } from "@/content/web/tabs";
import { muhuratFacts, planReminders, setupComplete, type ReminderSettings } from "@/lib/local";
import { sayClock, sayHour } from "@/lib/clock";
import type { Lang } from "@/lib/locales";
import { calendarFile, downloadCalendar } from "@/lib/web/calendar";
import { startHref } from "@/lib/web/start-path";
import { setReminders, useProfile, useSettings } from "@/lib/web/stores";

/* The Muhurat tab's reminder choices (apps/mobile/src/muhurat/MuhuratScreen.tsx):
   the app's five switches, saved at once in this browser, and one press that
   plans the reminders with the app's own planReminders and hands them to the
   person's calendar as a file. Nothing on the server or in the hydrating
   render; the frame around it holds its height. */

function zone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const two = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

/* The time is picked as an hour ("5 AM", "सुबह 5") and a minute, never with
   <input type="time">: that one follows the browser's own 12/24 setting, and
   the site says every time on the twelve-hour clock of src/lib/clock.ts. */
const SELECT = "min-h-[44px] border-2 border-ink bg-paper px-3 font-bold text-ink active:bg-paper2";

const LINK =
  "inline-flex min-h-[44px] items-center px-1 -ml-1 text-[0.8125rem] font-bold text-sindoor underline underline-offset-4 active:bg-paper2";

function Row({
  title,
  value,
  onChange,
  children,
}: {
  title: string;
  value: boolean;
  onChange: (next: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-3.5 border-b-[1.5px] border-rule py-3">
      <div className="min-w-0 flex-1">
        <p className="display text-[1.1875rem] leading-[1.25] text-ink" style={{ fontWeight: 700 }}>
          {title}
        </p>
        {children}
      </div>
      <Toggle label={title} value={value} onChange={onChange} />
    </li>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <p className="mt-0.5 text-[0.8125rem] leading-[1.4] text-ink2">{children}</p>;
}

export function Reminders({ lang }: { lang: Lang }) {
  const profile = useProfile();
  const settings = useSettings();
  const [picking, setPicking] = useState(false);
  const [added, setAdded] = useState(false);
  const copy = MUHURAT[lang];
  const web = TABS_WEB[lang];

  const water = profile?.water ?? null;
  const place = profile?.place ?? null;
  // The place is read by value: a new object with the same point is the same place.
  const lat = place?.lat;
  const lon = place?.lon;
  const facts = useMemo(() => {
    if (!water || lat === undefined || lon === undefined) return null;
    try {
      return muhuratFacts({ water, place: { lat, lon }, timeZone: zone(), lang, now: new Date() });
    } catch {
      return null;
    }
  }, [water, lat, lon, lang]);

  if (!profile || !settings) return null;

  if (!setupComplete(profile) || !water || !place) {
    return (
      <Link href={startHref(lang)} className={`${QUIET_ROW} mt-6`}>
        <span>{web.start}</span>
        <span aria-hidden="true" className="shrink-0 text-[1.25rem] leading-none">
          →
        </span>
      </Link>
    );
  }

  const r = settings.reminders;
  const change = (patch: Partial<ReminderSettings>) => {
    setAdded(false);
    setReminders(patch);
  };
  const fixed = r.dailyAt === "brahma" ? null : r.dailyAt;
  const shown = fixed ?? { hour: 5, minute: 30 };
  const daily = fixed
    ? fill(copy.daily.fixed, { time: sayClock(fixed, lang) })
    : facts?.brahmaToday
      ? fill(copy.daily.brahma, { time: facts.brahmaToday })
      : copy.daily.brahmaNoTime;
  const names = (list: string[] | undefined, fallback: string) => (list && list.length > 0 ? list.join(", ") : fallback);
  const anyOn = r.daily || r.riverDays || r.moon || r.ekadashi || r.festivals;

  function addToCalendar() {
    if (!settings || !water || !place) return;
    const now = new Date();
    const plan = planReminders({ settings: settings.reminders, place, timeZone: zone(), water, lang, now });
    downloadCalendar(calendarFile(plan, lang, now), web.calendar.filename);
    setAdded(true);
  }

  return (
    <div data-reminders>
      <ul className="border-t-[1.5px] border-rule">
        <Row title={copy.daily.title} value={r.daily} onChange={(v) => change({ daily: v })}>
          <Sub>{daily}</Sub>
          {r.daily ? (
            <div className="flex flex-wrap gap-x-3.5">
              <button type="button" className={LINK} onClick={() => setPicking((p) => !p)}>
                {fixed ? copy.daily.change : copy.daily.pick}
              </button>
              {fixed ? (
                <button
                  type="button"
                  className={LINK}
                  onClick={() => {
                    setPicking(false);
                    change({ dailyAt: "brahma" });
                  }}
                >
                  {copy.daily.useBrahma}
                </button>
              ) : null}
            </div>
          ) : null}
          {r.daily && picking ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
              <select
                aria-label={`${web.time}, ${copy.daily.hours}`}
                value={shown.hour}
                onChange={(e) => change({ dailyAt: { hour: Number(e.target.value), minute: shown.minute } })}
                className={SELECT}
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {sayHour(h, lang)}
                  </option>
                ))}
              </select>
              <select
                aria-label={`${web.time}, ${copy.daily.minutes}`}
                value={shown.minute}
                onChange={(e) => change({ dailyAt: { hour: shown.hour, minute: Number(e.target.value) } })}
                className={SELECT}
              >
                {(MINUTES.includes(shown.minute) ? MINUTES : [...MINUTES, shown.minute].sort((x, y) => x - y)).map((m) => (
                  <option key={m} value={m}>
                    :{two(m)}
                  </option>
                ))}
              </select>
              <button type="button" className={LINK} onClick={() => setPicking(false)}>
                {copy.daily.done}
              </button>
            </div>
          ) : null}
        </Row>
        <Row title={copy.river.title} value={r.riverDays} onChange={(v) => change({ riverDays: v })}>
          <Sub>{names(facts?.riverNames, copy.river.fallback)}</Sub>
        </Row>
        <Row title={copy.moon.title} value={r.moon} onChange={(v) => change({ moon: v })}>
          <Sub>{copy.moon.line}</Sub>
        </Row>
        <Row title={copy.ekadashi.title} value={r.ekadashi} onChange={(v) => change({ ekadashi: v })}>
          <Sub>{facts?.nextEkadashi ? fill(copy.ekadashi.lineNext, { day: facts.nextEkadashi }) : copy.ekadashi.line}</Sub>
        </Row>
        <Row title={copy.festivals.title} value={r.festivals} onChange={(v) => change({ festivals: v })}>
          <Sub>{names(facts?.festivalNames, copy.festivals.fallback)}</Sub>
        </Row>
      </ul>

      <button
        type="button"
        data-add-calendar
        onClick={addToCalendar}
        disabled={!anyOn}
        className={`${QUIET_ROW} mt-6 disabled:border-rule disabled:text-ink2 disabled:active:translate-y-0`}
      >
        <span>{web.calendar.add}</span>
        <span aria-hidden="true" className="shrink-0 text-[1.25rem] leading-none">
          ↓
        </span>
      </button>
      <p className="mt-3 text-sm leading-[1.6] text-ink2" aria-live="polite">
        {!anyOn ? web.calendar.empty : added ? web.calendar.done : web.calendar.line}
      </p>
    </div>
  );
}
