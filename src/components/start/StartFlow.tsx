"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SNAN } from "@/content/app";
import type { AppRivers } from "@/lib/app-rivers";
import { cleanPatch, cleanSankalp, profileOf, setupComplete, SETUP_STEPS, type Profile, type SetupStep } from "@/lib/local";
import { localePath, type Lang } from "@/lib/locales";
import { track } from "@/lib/track";
import { forgetPortrait, keepPortrait } from "@/lib/web/portrait";
import { DRAFT_KEY, parseStart, reachableStep, startHref, type StartMode, type StartQuery } from "@/lib/web/start-path";
import { profileStore, updateProfile, useProfile } from "@/lib/web/stores";
import { PlaceStep } from "./PlaceStep";
import { SankalpStep } from "./SankalpStep";
import { SheetStep } from "./SheetStep";
import { WaterStep } from "./WaterStep";

/* First open, as the app has it (apps/mobile/app/onboarding): one screen a
   step, one press a screen, the step line on top. Each step is an entry in
   the browser's history, so Back, the browser's or ours, walks the steps, and
   a reload opens the step in hand. First open writes each answer to the
   browser's profile as it is made; the sankalp, which completes the sheet,
   goes on Begin. An edit, from Settings, works on a draft kept for the tab's
   life and changes the profile only on Save.

   The server sends a blank paper screen: the step depends on the URL and on
   what this browser holds, and both are read after hydration, so no step
   ever shows that is not the person's. */

export type StepProps = {
  lang: Lang;
  mode: StartMode;
  /** What this journey works on: the profile on first open, the draft in an edit. */
  sheet: Profile;
  update: (patch: Partial<Profile>) => void;
  next: () => void;
  back: { label: string; onPress: () => void };
  rivers: AppRivers | null;
  keepPhoto: (file: File) => Promise<void>;
  dropPhoto: () => void;
  finish: (sankalp: string) => void;
};

/** Marks a history entry as one of ours: an edit that finds it on load is a reload, and keeps its draft. */
const OURS = "snanifyStart";

function Blank() {
  return <main className="min-h-[100svh]" />;
}

export function StartFlow({ lang, rivers }: { lang: Lang; rivers: AppRivers | null }) {
  const params = useSearchParams();
  const profile = useProfile();
  if (profile === null) return <Blank />;
  return <Flow lang={lang} rivers={rivers} profile={profile} query={parseStart(Object.fromEntries(params))} />;
}

function readDraft(): Profile | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Profile;
    return p && typeof p === "object" && Array.isArray(p.names) ? profileOf(p) : null;
  } catch {
    return null;
  }
}

function writeDraft(p: Profile | null): void {
  try {
    if (p) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(p));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* private mode: the draft lives in the page */
  }
}

function ours(): boolean {
  try {
    return !!(window.history.state as Record<string, unknown> | null)?.[OURS];
  } catch {
    return false;
  }
}

function Flow({ lang, rivers, profile, query }: { lang: Lang; rivers: AppRivers | null; profile: Profile; query: StartQuery }) {
  const router = useRouter();
  const editing = query.mode !== "first";
  // An edit opens on the profile; a reload, or an import, on the draft kept for the tab.
  const [draft, setDraft] = useState<Profile | null>(() =>
    editing ? ((ours() || query.mode === "import" ? readDraft() : null) ?? profileOf(profile)) : null,
  );
  const sheet = editing && draft ? draft : profile;
  const step = reachableStep(sheet, query.step);
  const index = SETUP_STEPS.indexOf(step);
  const base = { mode: query.mode, water: query.water ?? undefined, then: query.then ?? undefined };
  const shown = useRef<SetupStep | null>(null);

  // This entry is ours from now on, so a reload keeps an edit's draft.
  useEffect(() => {
    try {
      if (!ours()) window.history.replaceState({ ...(window.history.state ?? {}), [OURS]: 1 }, "");
    } catch {
      /* a history that refuses keeps the page as it is */
    }
  }, []);

  useEffect(() => {
    if (editing) writeDraft(draft);
  }, [editing, draft]);

  // A link that asks for a step ahead of the sheet lands on the first empty one, and says so in its URL.
  useEffect(() => {
    if (step !== query.step) window.history.replaceState({ [OURS]: 1 }, "", startHref(lang, { ...base, step }));
    // `base` is read from the query, which the URL already carries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, query.step, lang]);

  // A water the link names is chosen for a first open that has none yet.
  useEffect(() => {
    if (query.mode === "first" && query.water && !profileStore.read().water) updateProfile({ water: query.water });
  }, [query.mode, query.water]);

  // A new step opens at its top, with the headline in focus for a screen reader.
  useEffect(() => {
    if (shown.current !== null && shown.current !== step) {
      window.scrollTo(0, 0);
      document.querySelector<HTMLElement>("[data-headline]")?.focus({ preventScroll: true });
    }
    shown.current = step;
  }, [step]);

  const update = (patch: Partial<Profile>) => {
    if (editing) setDraft((d) => ({ ...(d ?? profileOf(profile)), ...cleanPatch(patch) }));
    else updateProfile(patch);
  };

  const go = (to: SetupStep) => {
    window.history.pushState({ [OURS]: 1, back: 1 }, "", startHref(lang, { ...base, step: to }));
  };

  /** A draft's photograph that the stored profile does not show. */
  const draftOnly = (uri: string | null) => (uri && uri !== profileStore.read().photoUri ? uri : null);

  const leave = () => {
    if (editing) {
      forgetPortrait(draftOnly(draft?.photoUri ?? null));
      writeDraft(null);
      router.push(localePath(lang, "/settings"));
    } else {
      router.push(localePath(lang, "/"));
    }
  };

  const back = () => {
    if (index === 0) return leave();
    const state = window.history.state as Record<string, unknown> | null;
    if (state?.back) window.history.back();
    else window.history.replaceState({ [OURS]: 1 }, "", startHref(lang, { ...base, step: SETUP_STEPS[index - 1] }));
  };

  const keepPhoto = async (file: File) => {
    if (editing) {
      const name = await keepPortrait(file, draftOnly(draft?.photoUri ?? null));
      update({ photoUri: name });
    } else {
      const name = await keepPortrait(file);
      updateProfile({ photoUri: name });
    }
  };

  const dropPhoto = () => {
    if (editing) forgetPortrait(draftOnly(sheet.photoUri));
    else forgetPortrait(sheet.photoUri);
    update({ photoUri: null });
  };

  const finish = (sankalp: string) => {
    if (editing) {
      const next = profileOf({ ...sheet, sankalp: cleanSankalp(sankalp) });
      if (!setupComplete(next)) return;
      const was = profileStore.read().photoUri;
      updateProfile(next);
      if (was && was !== next.photoUri) forgetPortrait(was);
      writeDraft(null);
      router.replace(localePath(lang, "/"));
      return;
    }
    const before = setupComplete(profileStore.read());
    updateProfile({ sankalp });
    const water = profileStore.read().water;
    if (!before) track("setup_done", water ? { water, lang } : { lang });
    const sitWater = query.then === "sit" ? (query.water ?? water) : null;
    router.replace(`${localePath(lang, "/sit")}${sitWater ? `?water=${sitWater}` : ""}`);
  };

  const props: StepProps = {
    lang,
    mode: query.mode,
    sheet,
    update,
    next: () => go(SETUP_STEPS[Math.min(index + 1, SETUP_STEPS.length - 1)]),
    back: { label: SNAN[lang].settings.back, onPress: back },
    rivers,
    keepPhoto,
    dropPhoto,
    finish,
  };

  // Each step keyed by its name, so its fields start from the sheet as it stands.
  if (step === "place") return <PlaceStep key="place" {...props} />;
  if (step === "water") return <WaterStep key="water" {...props} />;
  if (step === "sheet") return <SheetStep key="sheet" {...props} />;
  return <SankalpStep key="sankalp" {...props} />;
}
