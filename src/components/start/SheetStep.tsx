"use client";

import { useEffect, useRef, useState } from "react";
import { Specimen } from "@/components/sheet/Specimen";
import { ONBOARDING } from "@/content/app";
import { prayersFor } from "@/content/prayers";
import { setupContent } from "@/content/setup";
import { SETTINGS_COPY } from "@/content/web/settings";
import { cleanNames } from "@/lib/local";
import { LIMITS } from "@/lib/limits";
import { fileUrl } from "@/lib/web/files";
import type { StepProps } from "./StartFlow";
import { Choice, Field, Frame, Label, Press, QuietLink, Small } from "./StepLine";

/* The sheet, a port of apps/mobile/app/onboarding/sheet.tsx: the names beside
   the live specimen, so each name lands on the sheet as it is typed; the
   water's prayers as choices; the photograph, cut and kept in this browser. */

/** The live sheet beside the names: a 9:16 card this wide. */
const SPECIMEN_W = 104;

export function SheetStep({ lang, sheet, update, next, back, rivers, keepPhoto, dropPhoto }: StepProps) {
  const copy = ONBOARDING[lang];
  const setup = setupContent[lang];
  // The fields hold what is typed, empty ones included; the sheet gets the cleaned list.
  const [names, setNames] = useState<string[]>(sheet.names.length ? sheet.names : [""]);
  const [cutting, setCutting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  const prayers = sheet.water ? prayersFor(sheet.water) : [];
  const ready = sheet.prayerId !== null && cleanNames(names).length > 0;

  useEffect(() => {
    let live = true;
    void fileUrl(sheet.photoUri).then((url) => {
      if (live) setPreview(url);
    });
    return () => {
      live = false;
    };
  }, [sheet.photoUri]);

  const setName = (i: number, value: string) => {
    const all = names.map((n, j) => (j === i ? value : n));
    setNames(all);
    update({ names: cleanNames(all) });
  };

  const chosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setFailed(false);
    setCutting(true);
    try {
      await keepPhoto(file);
    } catch {
      setFailed(true);
    } finally {
      setCutting(false);
    }
  };

  return (
    <Frame
      step="sheet"
      lang={lang}
      title={copy.sheet.title}
      hint={copy.sheet.hint}
      back={back}
      press={<Press label={copy.next} disabled={!ready} onPress={next} />}
    >
      <div className="mb-2 flex items-start gap-3.5">
        {sheet.water ? (
          <div className="mt-1.5 shrink-0 border-[1.5px] border-ink" style={{ width: SPECIMEN_W }}>
            <Specimen profile={{ ...sheet, names: cleanNames(names) }} lang={lang} rivers={rivers} />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label>{setup.names.label}</Label>
          {names.map((name, i) => (
            <Field
              key={i}
              type="text"
              value={name}
              onChange={(e) => setName(i, e.target.value)}
              placeholder={i === 0 ? copy.sheet.yourName : copy.sheet.name}
              maxLength={LIMITS.nameChars}
              autoCapitalize="words"
              autoCorrect="off"
              autoComplete={i === 0 ? "name" : "off"}
              spellCheck={false}
              enterKeyHint="next"
              aria-label={i === 0 ? copy.sheet.yourName : `${copy.sheet.name} ${i + 1}`}
            />
          ))}
          {names.length < LIMITS.maxNames ? (
            <QuietLink label={setup.names.add} onPress={() => setNames((all) => [...all, ""])} />
          ) : null}
        </div>
      </div>

      <Label>{setup.prayer.label}</Label>
      {prayers.map((p) => (
        <Choice
          key={p.id}
          chosen={sheet.prayerId === p.id}
          label={`${p.title[lang]}\n${p.devanagari[0]}`}
          onPress={() => update({ prayerId: p.id })}
        />
      ))}

      <Label>{setup.portrait.label}</Label>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        onChange={chosen}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      {sheet.photoUri ? (
        <div className="flex items-center gap-4">
          <div className="h-[120px] w-24 shrink-0 border-2 border-ink bg-paper2">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="flex flex-col">
            <QuietLink label={setup.portrait.change} disabled={cutting} onPress={() => picker.current?.click()} />
            <QuietLink label={setup.portrait.remove} disabled={cutting} onPress={dropPhoto} tone="ink" />
          </div>
        </div>
      ) : (
        <QuietLink
          label={cutting ? SETTINGS_COPY[lang].photoWorking : copy.sheet.addPhoto}
          disabled={cutting}
          onPress={() => picker.current?.click()}
        />
      )}
      {failed ? <Small lang={lang}>{copy.sheet.photoFailed}</Small> : null}
    </Frame>
  );
}
