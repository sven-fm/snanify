"use client";

import { useState } from "react";
import { ONBOARDING, SNAN } from "@/content/app";
import { setupContent } from "@/content/setup";
import { cleanSankalp } from "@/lib/local";
import { LIMITS } from "@/lib/limits";
import type { StepProps } from "./StartFlow";
import { Choice, Frame, Press, Small } from "./StepLine";

/* The sankalp, a port of apps/mobile/app/onboarding/sankalp.tsx: three
   examples to take as they are, or the person's own words under a counter.
   Held here until the press: the sankalp completes the sheet, so first open
   writes it on Begin, and an edit writes the whole draft on Save. */

/** Which line is chosen: one of the examples, or the person's own words. */
type Pick = number | "own" | null;

export function SankalpStep({ lang, sheet, back, finish, mode }: StepProps) {
  const copy = ONBOARDING[lang];
  const setup = setupContent[lang].sankalp;
  const kept = sheet.sankalp;
  // An edit opens on the words already kept: one of the examples, or the person's own.
  const keptExample = (setup.examples as readonly string[]).indexOf(kept);
  const [pick, setPick] = useState<Pick>(kept ? (keptExample >= 0 ? keptExample : "own") : null);
  const [own, setOwn] = useState(kept && keptExample < 0 ? kept : "");

  const sankalp = cleanSankalp(pick === "own" ? own : pick !== null ? setup.examples[pick] : "");

  return (
    <Frame
      step="sankalp"
      lang={lang}
      title={copy.sankalp.title}
      hint={setup.hint}
      back={back}
      press={
        <Press
          label={mode === "first" ? copy.sankalp.begin : SNAN[lang].save}
          disabled={!sankalp}
          onPress={() => finish(sankalp)}
        />
      }
    >
      {setup.examples.map((line, i) => (
        <Choice key={line} chosen={pick === i} label={line} onPress={() => setPick(i)} />
      ))}
      <Choice chosen={pick === "own"} label={copy.sankalp.writeOwn} onPress={() => setPick("own")} />
      {pick === "own" ? (
        <>
          <textarea
            autoFocus
            value={own}
            onChange={(e) => setOwn(e.target.value)}
            placeholder={setup.placeholder}
            maxLength={LIMITS.sankalpChars}
            rows={3}
            aria-label={setup.label}
            className="field min-h-[96px] w-full resize-none py-2.5 text-[17px] leading-[1.5] text-ink"
          />
          <Small lang={lang}>{setup.remaining.replace("{n}", String(LIMITS.sankalpChars - own.length))}</Small>
        </>
      ) : null}
    </Frame>
  );
}
