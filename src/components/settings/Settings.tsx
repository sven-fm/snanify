"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Segments } from "@/components/shell/Segments";
import { Toggle } from "@/components/shell/Toggle";
import { SITTING_SOUND, SNAN } from "@/content/app";
import { SETTINGS_COPY } from "@/content/web/settings";
import { portraitName, setupComplete, type ThemeChoice } from "@/lib/local";
import { localePath, type Lang } from "@/lib/locales";
import { filesMode, getFile } from "@/lib/web/files";
import { startHref } from "@/lib/web/start-path";
import { persistence } from "@/lib/web/storage";
import { useHydrated } from "@/lib/web/store";
import { setSettings, setWeb, useProfile, useSettings, useWeb } from "@/lib/web/stores";

/* Settings, from the cog, a port of apps/mobile/app/settings.tsx: day, night
   or the phone's own; the language; the sound; the sheet; the account; the
   privacy page. Every choice is kept in this browser. The controls wait for
   the browser's stores, so a stored choice never shows as another first. */

const QUIET =
  "-ml-1 inline-flex min-h-[44px] items-center self-start px-1 text-[15px] font-bold text-sindoor underline decoration-2 underline-offset-4 active:bg-paper2";

function Label({ children }: { children: string }) {
  return <h2 className="mt-4 text-[15px] font-bold leading-[22px] text-ink">{children}</h2>;
}

/** The theme on <html> now, as the boot script sets it on the next load. */
function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  let dark = choice === "dark";
  if (choice === null) {
    try {
      dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      // The old key would win over the phone on the next load.
      localStorage.removeItem("snanify-theme");
    } catch {
      /* the phone's scheme stays as it is */
    }
  }
  root.classList.add("theming");
  window.setTimeout(() => root.classList.remove("theming"), 260);
  root.classList.toggle("dark", dark);
  setSettings({ theme: choice });
}

/** The phone's own language, as far as this edition set goes. */
function phoneLang(): Lang {
  try {
    return navigator.languages?.some((l) => l.toLowerCase().startsWith("hi")) ? "hi" : "en";
  } catch {
    return "en";
  }
}

export function Settings({ lang }: { lang: Lang }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const settings = useSettings();
  const profile = useProfile();
  const web = useWeb();
  const copy = SNAN[lang].settings;
  const sound = SITTING_SOUND[lang];
  const own = SETTINGS_COPY[lang];
  // Said once: this browser keeps the snan for the visit only.
  const [visitOnly, setVisitOnly] = useState(false);
  const seen = web?.storageNoticeSeen ?? true;

  useEffect(() => {
    if (!hydrated || seen) return;
    let live = true;
    // Asking for a file opens the database, which is what tells the two modes apart.
    void getFile(portraitName(0)).then(() => {
      if (!live) return;
      if (persistence() === "memory" || filesMode() === "memory") {
        setVisitOnly(true);
        setWeb({ storageNoticeSeen: true });
      }
    });
    return () => {
      live = false;
    };
  }, [hydrated, seen]);

  const themes: { value: ThemeChoice; label: string }[] = [
    { value: null, label: own.followDeviceScheme },
    { value: "light", label: copy.day },
    { value: "dark", label: copy.night },
  ];
  const langs: { value: Lang | null; label: string }[] = [
    { value: null, label: own.followDeviceLanguage },
    { value: "en", label: "English" },
    { value: "hi", label: "हिन्दी" },
  ];

  const chooseLang = (value: Lang | null) => {
    setSettings({ lang: value });
    const to = value ?? phoneLang();
    if (to !== lang) router.replace(localePath(to, "/settings"));
  };

  const setUp = profile !== null && setupComplete(profile);

  return (
    <div className="flex flex-col gap-2.5">
      {visitOnly ? (
        <p className={`border-l-[3px] border-sindoor pl-3 text-[15px] text-ink ${lang === "hi" ? "leading-[26px]" : "leading-[21px]"}`}>
          {own.visitOnly}
        </p>
      ) : null}

      <div aria-busy={!settings} className={`flex flex-col gap-2.5 ${settings ? "" : "invisible"}`}>
        <Label>{copy.appearance}</Label>
        <Segments label={copy.appearance} options={themes} value={settings?.theme ?? null} onChange={applyTheme} />

        <Label>{copy.language}</Label>
        <Segments label={copy.language} options={langs} value={settings?.lang ?? null} onChange={chooseLang} />

        <Label>{sound.title}</Label>
        <div className="flex min-h-[56px] items-center justify-between gap-4 border-y border-rule py-2">
          <p className={`flex-1 text-[15px] text-ink2 ${lang === "hi" ? "leading-[26px]" : "leading-[21px]"}`}>{sound.line}</p>
          <Toggle value={settings?.sound ?? true} onChange={(on) => setSettings({ sound: on })} label={sound.title} />
        </div>
      </div>

      <Label>{copy.sheet}</Label>
      <Link href={setUp ? startHref(lang, { mode: "edit" }) : startHref(lang)} className={QUIET}>
        {copy.editSheet}
      </Link>

      <Label>{own.account.label}</Label>
      <Link href={localePath(lang, "/settings/account")} prefetch={false} className={QUIET}>
        {own.account.link}
      </Link>

      <Label>{copy.privacy}</Label>
      <Link href={localePath(lang, "/privacy")} className={QUIET}>
        {own.privacyLink}
      </Link>
    </div>
  );
}
