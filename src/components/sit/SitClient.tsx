"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { GhatId } from "@/content/muhurat";
import { sittingCopy } from "@/content/app";
import { showsAppNote } from "@/lib/stores-live";
import { SIT_COPY } from "@/content/web/sit";
import { Sitting, type SittingSound, type SittingTouch } from "@/components/snan/Sitting";
import { buttonClass } from "@/components/ui";
import type { AppRivers } from "@/lib/app-rivers";
import { istToday, occasionToday, readingFor, tithiNames, type Profile } from "@/lib/local";
import { localePath, type Lang } from "@/lib/locales";
import { readTithi } from "@/lib/sky";
import { INITIAL, step } from "@/lib/sitting-machine";
import { track } from "@/lib/track";
import { ensureSheet } from "@/lib/web/sheet";
import { readingProps, sitRoute, startsAtOnce } from "@/lib/web/sit";
import {
  audioState,
  pauseSound,
  playCues,
  prepareSitting,
  resumeSound,
  startRiver,
  stopSitting,
  unlockSound,
} from "@/lib/web/sound";
import { markDay, profileStore, setWeb, settingsStore, useProfile, useSettings, webStore } from "@/lib/web/stores";
import { touch, touchDone } from "@/lib/web/touch";

/* ---------------------------------------------------------------------------
   /sit in the browser: the stores decide, the sitting runs.

   A sheet that is not set up goes to /start (with the asked water and the
   way back); a set-up sheet sits at its water, or at a valid `?water=` for
   this sitting only. Until the browser's storage is read, the page holds a
   quiet empty frame, so the server render and the hydrating render agree.

   THE SOUND OPENS IN THE TAP. The bell and the soft tone are fetched as the
   page opens and the water's bed is set at the day's level; the Begin tap
   opens the context and starts the river. With the sound off, or a context
   a tap already opened, the snan begins at once.

   THE MORNING IS KEPT HERE as the mark begins: one Patra per local day in
   this browser's zone, the sheet drawn in the background.
   --------------------------------------------------------------------------- */

const STARTED = step(INITIAL, { type: "start" });

const SOUND: SittingSound = { cues: playCues, pause: pauseSound, resume: resumeSound, unlock: unlockSound };
const TOUCH: SittingTouch = { weight: touch, done: touchDone };

function zone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function SitClient({ lang, rivers }: { lang: Lang; rivers: AppRivers | null }) {
  const params = useSearchParams();
  const router = useRouter();
  const profile = useProfile();
  const settings = useSettings();
  const asked = params.get("water");
  const route = useMemo(() => (profile ? sitRoute({ profile, water: asked, lang }) : null), [profile, asked, lang]);
  const away = route?.go === "start" ? route.href : null;

  useEffect(() => {
    if (away) router.replace(away);
  }, [away, router]);

  if (!profile || !settings || !route || route.go !== "sit") {
    return <div className="min-h-[70svh]" aria-busy="true" data-sit-waiting />;
  }

  /* A faster clock is a development affordance for tests and screenshots;
     production always sits in real time. */
  const fast = process.env.NODE_ENV === "production" ? 1 : Number(params.get("speed"));
  const speed = Number.isFinite(fast) && fast > 0 ? fast : 1;

  return <Sit key={route.water} lang={lang} water={route.water} rivers={rivers} profile={profile} soundOn={settings.sound} speed={speed} />;
}

function Sit({
  lang,
  water,
  rivers,
  profile,
  soundOn,
  speed,
}: {
  lang: Lang;
  water: GhatId;
  rivers: AppRivers | null;
  profile: Profile;
  soundOn: boolean;
  speed: number;
}) {
  /* The reading is fixed as the sitting opens; nothing changes under it. */
  const [today] = useState(() => {
    const now = new Date();
    return {
      props: readingProps(rivers, water, profile.place, lang, now),
      raw: readingFor(rivers, null, water, istToday(now), now).reading,
    };
  });
  const [atOnce] = useState(() => startsAtOnce({ soundOn, audio: audioState() }));
  const [note, setNote] = useState(false);
  /** The day's occasion, worked out after the first frame. The mark only reads it. */
  const occasion = useRef<Record<Lang, string> | null>(null);

  /* Before the sitting's own effects run, so the reading's bell finds the
     sound prepared when the snan begins at once. */
  useLayoutEffect(() => {
    const band = today.raw.kind === "modelled" ? today.raw.band : null;
    prepareSitting(water, band, () => settingsStore.read().sound);
    if (atOnce) startRiver();
    return () => stopSitting();
  }, [water, today, atOnce]);

  useEffect(() => {
    if (atOnce) track("sitting_start", { water, lang });
  }, [atOnce, water, lang]);

  useEffect(() => {
    const id = setTimeout(() => {
      occasion.current = occasionToday(water, new Date(), zone());
    }, 0);
    return () => clearTimeout(id);
  }, [water]);

  const onMark = () => {
    const at = new Date();
    const made = markDay({
      at,
      timeZone: zone(),
      water,
      tithi: tithiNames(readTithi(at)),
      occasion: occasion.current,
      reading: today.raw,
      sankalp: profileStore.read().sankalp,
    });
    // The sitting never waits for the sheet; the share press draws it if this does not.
    if (made.isNew) void ensureSheet(made.entry.day, lang).catch(() => null);
    track("sitting_done", { water, lang });
    if (made.isNew && made.entry.morningNo === 1) track("first_mark");
    if (showsAppNote(webStore.read().appNoteShown)) {
      setWeb({ appNoteShown: true });
      setNote(true);
    }
    return made;
  };

  const copy = SIT_COPY[lang];

  return (
    <Sitting
      lang={lang}
      t={sittingCopy(lang)}
      reading={today.props}
      sankalp={profile.sankalp}
      names={profile.names}
      waterSlug={water}
      leaveHref={localePath(lang, "/")}
      speed={speed}
      start={atOnce ? STARTED : undefined}
      onBegin={() => {
        unlockSound();
        startRiver();
      }}
      onMark={onMark}
      sound={SOUND}
      touch={TOUCH}
      markNote={
        note ? (
          <div className="mt-8 border-t border-rule pt-4" data-app-note>
            <p className="text-sm leading-[1.5] text-ink2">{copy.appNote}</p>
            <a href={`${localePath(lang, "/a")}?r=web-mark`} className={buttonClass("quiet", "mt-1")}>
              {copy.appBadge}
            </a>
          </div>
        ) : null
      }
    />
  );
}
