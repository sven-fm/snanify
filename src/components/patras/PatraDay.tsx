"use client";

import Link from "next/link";
import { PATRAS, dayLabel, getGhat, type Lang } from "@/shared/app";
import { localePath } from "@/lib/locales";
import { usePatras } from "@/lib/web/stores";
import { SHEET_COPY } from "@/content/web/sheet";
import { PATRAS_WEB } from "@/content/web/patras";
import { SheetImage } from "@/components/sheet/SheetImage";
import { ShareSheet } from "@/components/sheet/ShareSheet";
import { QUIET } from "@/components/site/Reference";

/* One kept sheet (apps/mobile/src/patras/PatraScreen.tsx): the full image,
   then the person's own sankalp in Eczar under it, read from this browser's
   store, so it shows to its owner alone and never rides on the shared image,
   then Share now. A sheet whose file is missing draws on opening. A day this
   browser holds no Patra for says where every morning waits. */

export function PatraDay({ day, lang }: { day: string; lang: Lang }) {
  const entries = usePatras();
  const copy = PATRAS[lang];
  const back = (
    <Link href={localePath(lang, "/patras")} className={QUIET}>
      {`‹ ${copy.sheet.back}`}
    </Link>
  );

  // Before the store is read: the back link and a frame of the page's height.
  if (entries === null) {
    return (
      <div data-patra-day="loading" className="min-h-[80svh]">
        {back}
      </div>
    );
  }

  const entry = entries.find((e) => e.day === day);
  if (!entry) {
    return (
      <div data-patra-day="missing" className="min-h-[80svh]">
        {back}
        <h1 className="display mt-2 mb-3 text-[1.5rem] leading-[1.17] text-ink" style={{ fontWeight: 700 }}>
          {PATRAS_WEB[lang].missing.title}
        </h1>
        <p className="text-[0.9375rem] leading-[1.5] text-ink2">{PATRAS_WEB[lang].missing.line}</p>
      </div>
    );
  }

  const river = getGhat(entry.water)?.river[lang] ?? "";
  const title = `${dayLabel(entry.day, lang)}, ${river}`;

  return (
    <div data-patra-day={day}>
      {back}
      <h1 className="display mt-2 mb-3 text-[1.5rem] leading-[1.17] text-ink" style={{ fontWeight: 700 }}>
        {title}
      </h1>
      <div data-patra-sheet className="mx-auto w-full max-w-[22rem] border-2 border-ink">
        <SheetImage name={entry.imageUri} day={entry.day} lang={lang} alt={SHEET_COPY[lang].alt.replace("{date}", title)} />
      </div>
      {entry.sankalp ? (
        <div className="mt-5">
          <p className="text-[0.75rem] leading-[1.35] font-bold text-ink2">{copy.sheet.yourWords}</p>
          <p className="display mt-1 text-[1.25rem] leading-[1.4] text-ink [overflow-wrap:anywhere]" style={{ fontWeight: 700 }}>
            {entry.sankalp}
          </p>
        </div>
      ) : null}
      <div className="mt-6 mr-1.5">
        <ShareSheet day={entry.day} lang={lang} />
      </div>
    </div>
  );
}
