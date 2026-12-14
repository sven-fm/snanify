"use client";

import { useMemo } from "react";
import { SNAN } from "@/content/app";
import { getGhat } from "@/content/rivers";
import { nextOccasion } from "@/lib/local";
import type { Lang } from "@/lib/locales";
import { useProfile } from "@/lib/web/stores";

/* The marigold card of the next day the person's river keeps, with their own
   Brahma muhurat that morning (apps/mobile/src/ui/NextCard.tsx). The date and
   the window are the occasion resolver's, computed at the person's place on
   the browser's clock. Nothing on the server or in the hydrating render. */

function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function NextForMe({ lang }: { lang: Lang }) {
  const profile = useProfile();
  const water = profile?.water ?? null;
  const lat = profile?.place?.lat;
  const lon = profile?.place?.lon;

  const occasion = useMemo(() => {
    if (!water || lat === undefined || lon === undefined) return null;
    try {
      return nextOccasion({ water, place: { lat, lon }, timeZone: browserZone(), lang, now: new Date() });
    } catch {
      return null;
    }
  }, [water, lat, lon, lang]);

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
