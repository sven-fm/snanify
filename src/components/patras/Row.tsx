"use client";

import Link from "next/link";
import { PATRAS, dayLabel, getGhat, type Lang, type PatraEntry } from "@/shared/app";
import { localePath } from "@/lib/locales";
import { SHEET_COPY } from "@/content/web/sheet";
import { SheetImage } from "@/components/sheet/SheetImage";

/* One morning on the shelf (the Row of apps/mobile/src/patras/PatrasScreen.tsx):
   the sheet's thumbnail, the day and the water, the tithi, a marigold tag on
   an occasion, and the share state under it: "Sent" in teal, or "Ready to
   send" with a small marigold Send that opens the day's own page, where the
   share press waits with the file in hand. The whole upper row opens it too. */

export function Row({ entry, lang }: { entry: PatraEntry; lang: Lang }) {
  const copy = PATRAS[lang];
  const river = getGhat(entry.water)?.river[lang] ?? "";
  const title = `${dayLabel(entry.day, lang)}, ${river}`;
  const occasion = entry.occasion?.[lang];
  const href = localePath(lang, `/patras/${entry.day}`);

  return (
    <li data-patra-row={entry.day} className="border-b-[1.5px] border-rule pb-2.5">
      <Link
        href={href}
        className="flex min-h-[44px] items-center gap-3 pt-2.5 [-webkit-tap-highlight-color:transparent] active:bg-paper2"
      >
        <span className="block w-[46px] shrink-0 border-[1.5px] border-ink">
          <SheetImage name={entry.imageUri} day={entry.day} lang={lang} alt={SHEET_COPY[lang].alt.replace("{date}", title)} thumb />
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="display text-[1.125rem] leading-[1.17] text-ink" style={{ fontWeight: 700 }}>
            {title}
          </span>
          <span className="text-[0.8125rem] leading-[1.4] text-ink2">{entry.tithi[lang]}</span>
          {occasion ? (
            <span className="mt-1 border-[1.5px] border-ink bg-marigold px-1.5 text-[0.6875rem] leading-[1.55] font-extrabold text-[var(--on-marigold)]">
              {occasion}
            </span>
          ) : null}
        </span>
      </Link>
      {entry.shared ? (
        <p data-sent className="mt-1.5 ml-[58px] text-[0.8125rem] leading-[1.4] font-bold text-teal">
          {`${copy.sent} ✓`}
        </p>
      ) : (
        <div className="ml-[58px] flex items-center gap-3">
          <span className="text-[0.8125rem] leading-[1.4] text-ink2">{copy.notSent}</span>
          <Link
            data-send
            href={href}
            aria-label={`${copy.send}, ${title}`}
            className="group flex min-h-[44px] items-center [-webkit-tap-highlight-color:transparent]"
          >
            <span className="flex min-h-[30px] items-center border-2 border-ink bg-marigold px-3.5 text-[0.8125rem] leading-[1.4] font-bold text-[var(--on-marigold)] group-active:bg-haldi">
              {copy.send}
            </span>
          </Link>
        </div>
      )}
    </li>
  );
}
