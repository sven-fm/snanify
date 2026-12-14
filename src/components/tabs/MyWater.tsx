"use client";

import Link from "next/link";
import { Gauge } from "@/components/kit/Gauge";
import { RIVERS_COPY, readingWords } from "@/content/app";
import type { GhatId } from "@/content/muhurat";
import { getGhat } from "@/content/rivers";
import type { AppRivers } from "@/lib/app-rivers";
import { istToday, readingFor } from "@/lib/local";
import { localePath, type Lang } from "@/lib/locales";
import { useProfile } from "@/lib/web/stores";

/* The Rivers tab's raised block (apps/mobile/src/rivers/RiversScreen.tsx): the
   person's own water first, its name in sindoor capitals, today's state word,
   the gauge, the ghat and the figure. The whole block opens the river's page
   and sinks under the thumb. It renders nothing on the server and in the
   hydrating render; the frame around it holds its height. */

const WALLS =
  "shadow-[1px_1px_0_var(--wall),2px_2px_0_var(--wall),3px_3px_0_var(--wall),4px_4px_0_var(--wall)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none";

export function MyWater({ lang, rivers }: { lang: Lang; rivers: AppRivers }) {
  const profile = useProfile();
  const ghat = profile?.water ? getGhat(profile.water) : undefined;
  if (!profile || !ghat) return null;

  const slug = ghat.slug as GhatId;
  const found = readingFor(rivers, null, slug, istToday());
  const words = readingWords(found.reading, { river: ghat.river[lang], city: ghat.city[lang] }, lang, found.offline);
  const copy = RIVERS_COPY[lang];

  return (
    <Link
      href={localePath(lang, `/rivers/${slug}`)}
      data-my-water={slug}
      aria-label={`${ghat.river[lang]}, ${words.state}`}
      className={`block border-2 border-ink bg-paper2 px-4 pb-4 pt-3 text-ink transition-[transform,box-shadow] duration-[120ms] ease-out active:duration-[70ms] [-webkit-tap-highlight-color:transparent] ${WALLS}`}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-ink2">{copy.yours}</span>
        <Chevron />
      </span>
      <span className="display mt-1 block text-[1.75rem] leading-[0.95] text-sindoor" style={{ fontWeight: 800 }}>
        {ghat.river[lang]}
      </span>
      <span className="display mt-2 block text-[1.125rem] leading-[1.25]" style={{ fontWeight: 700 }}>
        {words.state}
      </span>
      <Gauge
        className="mt-1"
        percentile={words.percentile}
        band={words.band}
        lang={lang}
        heading={false}
        pulse={!found.offline}
      />
      <span className="mt-3 block text-xs leading-[1.45] text-ink2">
        {ghat.ghat[lang]}, {ghat.city[lang]}
      </span>
      <span className="block text-xs leading-[1.45] text-ink2" data-figure>
        {words.figure}
      </span>
    </Link>
  );
}

/** The square chevron at the end of a block that opens (the app's kit/Chevron). */
function Chevron() {
  return (
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" className="shrink-0">
      <rect x="1" y="1" width="28" height="28" fill="var(--paper)" stroke="currentColor" strokeWidth="2" />
      <path d="M12 9 L18 15 L12 21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  );
}
