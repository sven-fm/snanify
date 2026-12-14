"use client";

import { useEffect, useRef, useState } from "react";
import type { AppRivers } from "@/lib/app-rivers";
import { devaFontClass } from "@/lib/fonts";
import { PATRA_H, PATRA_W, type Lang, type Profile } from "@/shared/app";
import { SHEET_COPY } from "@/content/web/sheet";
import { paintSheet, specimenModel } from "@/lib/web/sheet";

/* ---------------------------------------------------------------------------
   This morning's sheet as it would be, drawn live from what the setup holds:
   the sheet step shows it beside the names, so each name lands on the sheet
   as it is typed. Today's date, tithi and reading (the seasonal median when
   no feed is passed); no morning badge, as on a first morning; never the
   sankalp. The painter is the one that writes the shared PNG. A port of the
   app's apps/mobile/src/patra/Specimen.tsx.
   --------------------------------------------------------------------------- */

/** Typing waits this long before the sheet redraws. */
const SETTLE_MS = 120;

export function Specimen({
  profile,
  lang,
  rivers = null,
  className = "",
}: {
  profile: Profile;
  lang: Lang;
  /** The day's feed, when the page has it. */
  rivers?: AppRivers | null;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  // The morning is fixed when the screen opens, so typing redraws the names only.
  const [now] = useState(() => new Date());
  const { place, water, prayerId, names, photoUri } = profile;
  const key = JSON.stringify([place, water, prayerId, names, photoUri, lang, rivers?.generatedAt ?? null]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!ctx) return;
    const mine = ++turn.current;
    const timer = window.setTimeout(() => {
      const model = specimenModel({ place, water, prayerId, names, photoUri, sankalp: "" }, lang, rivers, now);
      void paintSheet(ctx, model, () => turn.current === mine).catch(() => {});
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
    // `key` stands for every field the model reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, now]);

  return (
    <div data-sheet-fonts className={`${devaFontClass} w-full ${className}`}>
      <canvas
        ref={canvas}
        width={PATRA_W}
        height={PATRA_H}
        role="img"
        aria-label={SHEET_COPY[lang].specimenAlt}
        className="block aspect-[9/16] h-auto w-full bg-paper2"
      />
    </div>
  );
}
