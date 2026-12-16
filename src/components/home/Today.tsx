"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  GAUGE_BY_SLUG,
  PATRAS,
  SNAN,
  chain,
  distanceLine,
  getGhat,
  greatCircleKm,
  headline,
  istToday,
  localDay,
  morningWords,
  nextCountLine,
  nextOccasion,
  readingFor,
  readingWords,
  setupComplete,
  skyClock,
  type Lang,
  type NextOccasion,
} from "@/shared/app";
import type { AppRivers } from "@/lib/app-rivers";
import { localePath } from "@/lib/locales";
import { Gauge } from "@/components/kit";
import { CTA, buttonClass } from "@/components/ui";
import { HOME } from "@/content/web/home";
import { awayLine, browserZone, pinnedPress } from "@/lib/web/home";
import { preloadSound, preloadSoundWhenIdle, unlockSoundSoon } from "@/lib/web/sound-lazy";
import { startHref } from "@/lib/web/start-path";
import { usePatras, useProfile } from "@/lib/web/stores";
import { NextCard } from "./NextCard";
import { TodayCard } from "./TodayCard";
import { Week } from "./Week";

/* ---------------------------------------------------------------------------
   The Snan tab for someone set up (apps/mobile/app/(tabs)/index.tsx): the
   river and its state, today's panchang, the week, the next occasion, the
   sheet's edit as a link, and one press into the sitting. Once today's snan
   is done the tab says so: the day's sheet with its morning and whether it
   went home, the next named count when it is near, the press shares it, and
   sitting again is a link.

   HYDRATION. The server renders this inside <When state="set">, which the
   boot script shows only to a browser holding a finished sheet. The stores
   read null on the server and in the hydrating render, so both render the
   same empty frame; the content arrives on the next render, from this
   browser's own storage. The clock is read only then too.

   THE PRESS IS PINNED. It sticks to the foot of the screen, over the tab bar
   on a phone, so it stays in reach whatever the cards above it take, and
   comes to rest at the end of the tab, just above the footer's river, the
   one river on this screen.
   --------------------------------------------------------------------------- */

/* The morning this tab speaks of: taken when it first renders in the browser,
   again whenever the tab comes back into view, and every minute. */
let stamp = 0;
function subscribeNow(cb: () => void): () => void {
  const tick = () => {
    stamp = Date.now();
    cb();
  };
  const onShow = () => {
    if (document.visibilityState === "visible") tick();
  };
  document.addEventListener("visibilitychange", onShow);
  const id = window.setInterval(tick, 60_000);
  return () => {
    document.removeEventListener("visibilitychange", onShow);
    window.clearInterval(id);
  };
}
function readNow(): number {
  if (!stamp) stamp = Date.now();
  return stamp;
}
function useNow(): Date | null {
  const at = useSyncExternalStore(subscribeNow, readNow, () => 0);
  return at ? new Date(at) : null;
}

/* The sheet's thumbnail and its share press carry the painter and the files;
   they load only once a morning is done. */
const SheetImage = dynamic(() => import("@/components/sheet/SheetImage").then((m) => m.SheetImage), { ssr: false });
const ShareSheet = dynamic(() => import("@/components/sheet/ShareSheet").then((m) => m.ShareSheet), { ssr: false });

const SMALL = "text-[0.875rem] leading-[1.45] text-ink2";
const QUIET = buttonClass("quiet");

export function Today({ lang, rivers }: { lang: Lang; rivers: AppRivers }) {
  const profile = useProfile();
  const entries = usePatras();
  const at = useNow();
  const zone = browserZone();
  const ready = profile !== null && entries !== null && at !== null && setupComplete(profile);
  const water = ready ? profile.water : null;
  const place = ready ? profile.place : null;
  const day = at ? localDay(at, zone) : null;
  /* The sky's times are the chosen city's (the app's useSkyClock); the day,
     the week and the Patra stay on the browser's own clock. */
  const sky = place && at ? skyClock(place, zone, at, lang) : null;
  const skyZone = sky?.zone ?? zone;

  /* The sound waits for the idle moment, or the finger on Begin. */
  useEffect(() => preloadSoundWhenIdle(), []);

  /* The next occasion is a few weeks of sky: worked out after the frame. */
  const [occasion, setOccasion] = useState<{ key: string; value: NextOccasion | null } | null>(null);
  const occasionKey = water && place && day ? `${water}|${place.lat}|${place.lon}|${skyZone}|${lang}|${day}` : null;
  useEffect(() => {
    if (!occasionKey || !water || !place) return;
    let live = true;
    const id = window.setTimeout(() => {
      try {
        const value = nextOccasion({ water, place, timeZone: skyZone, lang, now: new Date() });
        if (live) setOccasion({ key: occasionKey, value });
      } catch (e) {
        console.warn("next occasion: the card could not be read", e);
      }
    }, 0);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
    // The key holds every input that changes the answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occasionKey]);

  const ghat = water ? getGhat(water) : undefined;
  if (!ready || !water || !place || !at || !day || !ghat) {
    // The server's frame, and the hydrating render's: the same empty column.
    return <div className="mx-auto min-h-[100svh] max-w-md px-4" />;
  }

  const t = SNAN[lang].tab;
  const hi = lang === "hi";
  const river = ghat.river[lang];
  const { reading, offline } = readingFor(rivers, null, water, istToday(at), at);
  const words = readingWords(reading, { river, city: ghat.city[lang] }, lang, offline);
  const km = greatCircleKm([place.lat, place.lon], GAUGE_BY_SLUG[water].ghat);
  const today = entries.find((e) => e.day === day);
  const press = pinnedPress(entries, day);
  const [lead, tail] = (today ? t.done : headline(lang, at.getHours())).split("{river}");
  const mornings = chain(entries, day);
  const near = today && mornings.next && mornings.next.left <= 3 ? nextCountLine(mornings.next, lang) : null;
  const done = PATRAS[lang];
  const next = occasion && occasion.key === occasionKey ? occasion.value : null;
  const sitHref = localePath(lang, "/sit");
  const away = sky ? awayLine(sky, lang) : null;

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md flex-col">
      <div className="px-4 pt-5">
        <h1
          className={`display text-ink ${hi ? "text-[2rem]" : "text-[2.125rem] uppercase min-[380px]:text-[2.25rem]"}`}
          style={{ fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" }}
        >
          {lead}
          <span className="text-sindoor">{river}</span>
          {tail}
        </h1>
        <p className={`mt-2.5 ${SMALL}`}>
          {ghat.ghat[lang]}, {ghat.city[lang]}
        </p>
        <p className={SMALL}>{distanceLine(km, lang)}</p>

        <p className="display mt-5 text-[1.375rem] leading-[1.25] text-ink" style={{ fontWeight: 700 }}>
          {words.state}
        </p>
        <Gauge
          className="mt-1 text-ink"
          percentile={words.percentile}
          band={words.band}
          lang={lang}
          figure={words.figure}
          heading={false}
          pulse={words.band !== null}
        />

        {away ? (
          <Link
            href={startHref(lang, { mode: "edit" })}
            data-today-away
            className={`mt-2 block py-1.5 active:opacity-60 ${SMALL}`}
          >
            {away} <span className="whitespace-nowrap font-bold text-ink underline underline-offset-2">{t.awayPress}</span>
          </Link>
        ) : null}

        <TodayCard lang={lang} place={place} timeZone={skyZone} now={at} />
        <Week chain={mornings} lang={lang} />

        {today ? (
          <>
            <Link
              href={localePath(lang, `/patras/${today.day}`)}
              aria-label={`${morningWords(today.morningNo, lang)}, ${today.shared ? done.sent : done.notSent}`}
              className="mt-5 flex items-center gap-3.5 border-[1.5px] border-ink p-2.5 text-ink active:bg-paper2"
            >
              <span className="block w-[54px] shrink-0">
                <SheetImage name={today.imageUri} day={today.day} lang={lang} alt={HOME[lang].todayAlt} thumb />
              </span>
              <span className="min-w-0 flex-1">
                <span className="display block text-[1.25rem] leading-[1.25]" style={{ fontWeight: 700 }}>
                  {morningWords(today.morningNo, lang)}
                </span>
                <span className={`block text-[0.875rem] leading-[1.45] ${today.shared ? "text-teal" : "text-ink2"}`}>
                  {today.shared ? `✓ ${done.sent}` : done.notSent}
                </span>
              </span>
              <span aria-hidden="true" className="px-1 text-[1.25rem] font-bold leading-none">
                ›
              </span>
            </Link>
            {near ? <p className="mt-2.5 text-[0.875rem] leading-[1.45] text-ink">{near}</p> : null}
          </>
        ) : null}

        {next ? <NextCard river={river} occasion={next} lang={lang} /> : null}

        <div className="mt-3 flex flex-col items-start">
          <Link href={localePath(lang, "/calendar")} className={QUIET}>
            {HOME[lang].calendar}
          </Link>
          {today ? (
            <Link href={sitHref} onPointerDown={() => void preloadSound()} onClick={unlockSoundSoon} className={QUIET}>
              {t.sitAgain}
            </Link>
          ) : null}
          <Link href={startHref(lang, { mode: "edit" })} className={QUIET}>
            {t.edit}
          </Link>
        </div>
      </div>

      {/* The one press, pinned: sticky over the tab bar on a phone, at the
          window's foot from md, and at rest above the footer's river at the end. */}
      <div className="sticky bottom-[calc(60px+env(safe-area-inset-bottom))] z-10 mt-auto bg-paper px-4 pt-3 pb-3 md:bottom-0">
        <div className="border-t-[1.5px] border-rule pt-3 pr-1.5 pb-1.5" data-today-press={press ?? undefined}>
          {press === "share" && today ? (
            <ShareSheet day={today.day} lang={lang} />
          ) : (
            <Link href={sitHref} onPointerDown={() => void preloadSound()} onClick={unlockSoundSoon} className="flex">
              <CTA className="w-full">{t.begin}</CTA>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
