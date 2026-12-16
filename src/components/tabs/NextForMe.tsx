"use client";

import { useMemo } from "react";
import { SNAN } from "@/content/app";
import { getGhat } from "@/content/rivers";
import { nextOccasion, skyClock } from "@/lib/local";
import { browserZone } from "@/lib/web/home";
import type { Lang } from "@/lib/locales";
import { useProfile } from "@/lib/web/stores";

/* The marigold card of the next day the person's river keeps, with their own
   Brahma muhurat that morning (apps/mobile/src/ui/NextCard.tsx). The date and
   the window are the occasion resolver's, computed at the person's place and
   said on its clock, as the Snan tab says them (skyClock): the city's where
   the browser keeps another, else the browser's. The reminders below stay on
   the browser's clock, because they ring there. Nothing on the server or in
   the hydrating render. */

export function NextForMe({ lang }: { lang: Lang }) {
  const profile = useProfile();
  const water = profile?.water ?? null;
  const place = profile?.place ?? null;

  const occasion = useMemo(() => {
    if (!water || !place) return null;
    try {
      const now = new Date();
      const sky = skyClock(place, browserZone(), now, lang);
      return nextOccasion({ water, place, timeZone: sky.zone, lang, now });
    } catch {
      return null;
    }
  }, [water, place, lang]);

  const ghat = water ? getGhat(water) : undefined;
  if (!occasion || !ghat) return null;

  return (
    <div data-next-occasion className="flex items-center gap-3 border-2 border-ink bg-marigold px-3 py-2.5 text-[var(--on-marigold)]">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold leading-[1.45]">{SNAN[lang].tab.comingUp.replace("{river}", ghat.river[lang])}</p>
        <p className="display text-[1.25rem] leading-[1.25]" style={{ fontWeight: 700 }}>
          {occasion.name}
        </p>
        <p className="text-xs leading-[1.45]">
          {occasion.day}, {occasion.window}
        </p>
      </div>
    </div>
  );
}
