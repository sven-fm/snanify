"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  PANCHANG,
  localDay,
  nakshatraShort,
  panchangKept,
  sunWords,
  tithiWords,
  type DayPanchang,
  type Lang,
} from "@/shared/app";
import { holdClock } from "@/lib/clock";
import { localePath } from "@/lib/locales";
import { Moon } from "./Moon";

/* Today's panchang on the Snan tab, under the gauge (apps/mobile/src/panchang/
   TodayCard.tsx): the tithi with its paksha, then the nakshatra, sunrise and
   Brahma muhurat, the moon at the side. The whole block opens the panchang.
   The sky is worked out after the frame paints, so the tab draws at once and
   the card arrives into a box already its height. */

type Place = { lat: number; lon: number };

export function TodayCard({ lang, place, timeZone, now }: { lang: Lang; place: Place; timeZone: string; now: Date }) {
  const day = localDay(now, timeZone);
  const [p, setP] = useState<DayPanchang | null>(null);

  useEffect(() => {
    let live = true;
    const id = window.setTimeout(() => {
      try {
        const value = panchangKept({ place, timeZone, day });
        if (live) setP(value);
      } catch (e) {
        console.warn("panchang: today's card could not be read", e);
      }
    }, 0);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [place, timeZone, day]);

  const hi = lang === "hi";
  const tithi = p ? tithiWords(p, lang) : "";
  const nak = p ? nakshatraShort(p, lang) : "";
  const sun = p ? sunWords(p, timeZone, lang) : "";
  const small = hi ? [`${nak}, ${sun}`] : [nak, sun];

  return (
    <Link
      href={localePath(lang, "/panchang")}
      aria-label={p ? `${PANCHANG[lang].link}: ${tithi}, ${nak}, ${sun}` : PANCHANG[lang].link}
      className={`mt-4 flex items-center gap-3 border-[1.5px] border-ink px-3 py-1.5 text-ink active:bg-paper2 ${hi ? "min-h-[66px]" : "min-h-[76px]"}`}
    >
      {p ? (
        <>
          <Moon illumination={p.moon.illumination} waxing={p.moon.waxing} size={30} />
          <span className="min-w-0 flex-1">
            <span className="display block truncate text-[1.1875rem] leading-[1.2]" style={{ fontWeight: 700 }}>
              {tithi}
            </span>
            {small.map((line) => (
              /* The small lines wrap rather than cut: a twelve-hour time ("5:58 AM")
                 is longer than the old 24-hour one, and the reading must stay whole. */
              <span key={line} className="block text-[0.75rem] leading-[1.4] text-ink2">
                {holdClock(line)}
              </span>
            ))}
          </span>
          <span aria-hidden="true" className="px-1 text-[1.25rem] font-bold leading-none">
            ›
          </span>
        </>
      ) : null}
    </Link>
  );
}
