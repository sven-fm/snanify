"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { sayClockAt } from "@/lib/clock";

/* ---------------------------------------------------------------------------
   The clock at the ghat, live, and the same moment in six cities.

   It ticks once a second from the phone's own clock. The ghat's line is IST;
   the reader's own zone comes from the browser and is printed under it; each
   city carries the same instant in its own zone and says whether that is the
   previous day, the same day or the next day relative to the ghat. The
   windows are today's at Har Ki Pauri, computed on the server once a day and
   handed down; the one open now is marked, otherwise the next.

   The times are src/lib/clock.ts, the dates Intl. src/content/muhurat.ts has a dual-clock formatter,
   but it drags the whole muhurat dataset into the browser bundle, which is
   the hydration trap noted on the setup form. Nothing here imports content.

   The page is cached for a day, so the server's own "now" is hours old by the
   time a phone hydrates it. The first frame therefore starts from `renderedAt`,
   the instant the server rendered, which travels in the payload and is the
   same on both sides: the markup always matches, and the effect sets the real
   time straight after. A mismatch here once threw React error 418 on every
   load and took the set-up stamp off <html> with it.
   --------------------------------------------------------------------------- */

const GHAT_ZONE = "Asia/Kolkata";

export type ClockZone = { zone: string; label: string };
export type ClockWindow = { name: string; startsAt: string; endsAt: string };

export type ClockCopy = {
  atTheGhat: string;
  whereYouAre: string;
  elsewhere: string;
  window: string;
  openNow: string;
  nextWindow: string;
  sunrise: string;
  live: string;
  shiftBack: string;
  shiftSame: string;
  shiftForward: string;
};

function locale(lang: string): string {
  return lang === "hi" ? "hi-IN" : "en-IN";
}

/** "5:12 AM", "सुबह 5:12": the one clock of src/lib/clock.ts, built from numbers, so the server and the browser print the same letters. */
function timeIn(at: Date, zone: string, lang: string, seconds = false): string {
  return sayClockAt(at, zone, lang === "hi" ? "hi" : "en", seconds);
}

function dayIn(at: Date, zone: string, lang: string): string {
  return new Intl.DateTimeFormat(locale(lang), {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(at);
}

/** "2026-09-16" in a zone, for comparing civil dates. */
function civil(at: Date, zone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

function shift(at: Date, zone: string): -1 | 0 | 1 {
  const a = civil(at, zone);
  const b = civil(at, GHAT_ZONE);
  return a < b ? -1 : a > b ? 1 : 0;
}

function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || GHAT_ZONE;
  } catch {
    return GHAT_ZONE;
  }
}

export function LiveClock({
  lang,
  t,
  zones,
  windows,
  sunrise,
  renderedAt,
}: {
  lang: string;
  t: ClockCopy;
  zones: ClockZone[];
  /** Today's windows at the ghat, ISO instants. */
  windows: ClockWindow[];
  /** Today's sunrise at the ghat, an ISO instant, or null. */
  sunrise: string | null;
  /** When the server rendered the page, an ISO instant: the first frame's "now". */
  renderedAt: string;
}) {
  const [now, setNow] = useState(() => new Date(renderedAt));
  /* The reader's zone: the browser's on the client, nothing on the server. */
  const mine = useSyncExternalStore(
    () => () => {},
    () => browserZone(),
    () => null,
  );

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const ms = now.getTime();
  const open = windows.find((w) => Date.parse(w.startsAt) <= ms && ms < Date.parse(w.endsAt));
  const next = windows.find((w) => Date.parse(w.startsAt) > ms);
  const shown = open ?? next ?? null;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-14">
      {/* the ghat clock, primary */}
      <div className="tint self-start p-7">
        <h3 className="display text-xl text-ink">{t.atTheGhat}</h3>
        <p className="display mt-6 text-2xl text-ink">
          {dayIn(now, GHAT_ZONE, lang)}
        </p>
        <p className="display tabular mt-1 text-4xl text-sindoor">
          {timeIn(now, GHAT_ZONE, lang, true)}
        </p>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink2">
          <span className="h-2 w-2 bg-sindoor" aria-hidden="true" />
          IST, {t.live}
        </p>

        {mine && mine !== GHAT_ZONE && (
          <div className="mt-8">
            <p className="label text-ink2">{t.whereYouAre}</p>
            <p className="display tabular mt-2 text-2xl text-ink">
              {timeIn(now, mine, lang)}
              <span className="ml-3 text-base text-ink2">{dayIn(now, mine, lang)}</span>
            </p>
            <p className="mt-1 text-xs text-ink2">{mine.replace(/_/g, " ")}</p>
          </div>
        )}

        <dl className="mt-7 text-sm">
          {shown && (
            <div className="flex justify-between gap-4 border-b border-rule py-3">
              <dt className="label text-ink2">{open ? t.openNow : t.nextWindow}</dt>
              <dd className="text-right text-ink">
                {shown.name}, {timeIn(new Date(shown.startsAt), GHAT_ZONE, lang)}
              </dd>
            </div>
          )}
          {sunrise && (
            <div className="flex justify-between gap-4 py-3">
              <dt className="label text-ink2">{t.sunrise}</dt>
              <dd className="text-right text-ink">{timeIn(new Date(sunrise), GHAT_ZONE, lang)} IST</dd>
            </div>
          )}
        </dl>
      </div>

      {/* the same instant, elsewhere */}
      <div>
        <h3 className="display text-xl text-ink">{t.elsewhere}</h3>
        <ul className="mt-5">
          {zones.map((z) => {
            const s = shift(now, z.zone);
            return (
              <li
                key={z.zone}
                className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[10rem_1fr] sm:items-baseline sm:gap-6"
              >
                <p className="text-sm text-ink">{z.label}</p>
                <div>
                  <p className="text-sm text-ink2">
                    <span className="tabular text-ink">{timeIn(now, z.zone, lang)}</span>, {dayIn(now, z.zone, lang)}
                  </p>
                  <p className={`mt-1 text-xs ${s === 0 ? "text-ink2" : "text-sindoor"}`}>
                    {s < 0 ? t.shiftBack : s > 0 ? t.shiftForward : t.shiftSame}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
