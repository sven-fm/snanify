"use client";

import { useState } from "react";
import { ONBOARDING, waterWord } from "@/content/app";
import { RIVERS } from "@/content/rivers";
import { prayersFor } from "@/content/prayers";
import { setupContent } from "@/content/setup";
import type { GhatId } from "@/content/muhurat";
import { istToday, readingFor } from "@/lib/local";
import { PALETTE } from "@/lib/palette";
import type { StepProps } from "./StartFlow";
import { Choice, Dot, Frame, Press } from "./StepLine";

/* The water, a port of apps/mobile/app/onboarding/water.tsx: the six as
   choices, each with its ghat's plate, the river's name in sindoor, the ghat
   and the city, and how it runs today while the feed has today's figure (the
   usual-flow line when it has not). The chosen one sinks with a sindoor face. */

export function WaterStep({ lang, sheet, update, next, back, rivers }: StepProps) {
  const copy = ONBOARDING[lang];
  const [today] = useState(() => istToday());
  const hi = lang === "hi";

  const choose = (id: GhatId) => {
    // A prayer kept from another water stays only when this water offers it too.
    const keeps = sheet.prayerId !== null && prayersFor(id).some((p) => p.id === sheet.prayerId);
    update({ water: id, prayerId: keeps ? sheet.prayerId : null });
  };

  return (
    <Frame
      step="water"
      lang={lang}
      title={setupContent[lang].water.label}
      back={back}
      press={<Press label={copy.next} disabled={!sheet.water} onPress={next} />}
    >
      {RIVERS.map((r) => {
        const slug = r.slug as GhatId;
        const word = waterWord(readingFor(rivers, null, slug, today), lang);
        const chosen = sheet.water === slug;
        return (
          <Choice
            key={slug}
            flush
            chosen={chosen}
            label={`${r.river[lang]}, ${r.ghat[lang]}, ${r.city[lang]}${hi ? "। " : ". "}${word.text}`}
            onPress={() => choose(slug)}
          >
            <span className="flex min-h-[96px] w-full">
              {/* A print: it stays on day paper in both schemes, as on a river's screen. */}
              <span
                className="relative w-24 shrink-0 overflow-hidden border-r-2 border-ink"
                style={{ backgroundColor: PALETTE.day.paper }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/waters/${slug}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2.5">
                <span
                  className={`display text-[21px] ${hi ? "leading-8" : "leading-[26px]"} ${chosen ? "" : "text-sindoor"}`}
                  style={{ fontWeight: 700 }}
                >
                  {r.river[lang]}
                </span>
                <span className={`text-[14px] font-normal ${hi ? "leading-6" : "leading-5"} ${chosen ? "" : "text-ink2"}`}>
                  {r.ghat[lang]}, {r.city[lang]}
                </span>
                <span className="mt-1 flex items-center gap-1.5">
                  {word.today ? <Dot color={chosen ? "currentColor" : "var(--sindoor)"} size={7} /> : null}
                  <span className={`text-[13px] ${hi ? "leading-[22px]" : "leading-[18px]"}`}>{word.text}</span>
                </span>
              </span>
            </span>
          </Choice>
        );
      })}
    </Frame>
  );
}
