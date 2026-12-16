"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { BREATH, LIMB_ORDER, SITTING } from "@/lib/sitting-plan";
import { Band, Gauge, RiverHorizon, Seal } from "@/components/kit";
import { buttonClass } from "@/components/ui";
import { ShareSheet } from "@/components/sheet/ShareSheet";
import { SheetImage } from "@/components/sheet/SheetImage";
import { STILLNESS, STILLNESS_INK } from "@/lib/palette";
import { breathCount, fadeAway, stillCount } from "@/lib/countdown";
import type { FlowBand } from "@/lib/riverdata";
import {
  INITIAL,
  partNumber,
  progress,
  step,
  type Phase,
  type SittingState,
} from "@/lib/sitting-machine";
import { breathWeight, holdWeight, isNamedCount, type PatraEntry, type TouchWeight } from "@/lib/local";
import { markCountLine, shortDate } from "@/content/app";
import { SHEET_COPY } from "@/content/web/sheet";
import { SIT_COPY } from "@/content/web/sit";
import type { todayContent } from "@/content/today";
import type { AudioState } from "@/lib/web/sound";
import { track } from "@/lib/track";
import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The snan: five parts, three minutes (CLAUDE.md, "The product").

   CALM, AND THE SAME FAMILY AS THE LANDING. The same capitals, the same
   river, the same press, spoken softly. The ready screen carries the band
   and the one press; from Begin on there is no selling at all. The full
   river sits at the foot of every part; the stillness gets the night river
   on near black.

   THE PRACTICE OWNS THE SCREEN. From the press of Begin on the sitting is a
   fixed sheet over the whole viewport: no masthead, no tab bar, nothing to
   tap but Next, the hold, the share press at the mark and a small cross in
   the corner.

   THE CLOCK IS A FRAME LOOP, NOT AN INTERVAL. `setInterval` drifts, and a
   browser throttles it hard in a background tab. This accumulates real
   elapsed time from `performance.now()` deltas, so it is accurate to the
   frame.

   A HIDDEN PAGE PAUSES; IT NEVER RESTARTS. A locked phone or a switched tab
   stops the clock and the sound where they stood, and both come back with
   the page. A phone that keeps its sound after a lock (Safari's
   "interrupted") leaves one quiet "Tap for sound" line, and the sitting
   runs on in silence until the tap.

   THE MACHINE LIVES IN src/lib/sitting-machine.ts, with no React in it:
   "next" leaves the reading, the breath and the stillness early, the hold
   ends when the thumb has held for its whole length, and the mark finishes
   on its own.

   THE BREATH IS THE RIVER. The waves' vertical scale rises for four seconds
   and falls for six (`breathe`), at the river's own amplitude: a very low river
   barely stirs, a very high one swells. The motion is scrubbed by the
   sitting's own clock, so the water and the words never drift apart.

   THE BELL FOLLOWS THE PARTS, as on the phone (apps/mobile/src/sitting/
   useSitting.ts). Each change of part is compared with the last one heard,
   so a cue rings once per change, whether the clock or Next made it.

   THE HAND FEELS THE PARTS where the browser has touch: each second of the
   breath (`breathWeight`), the thumb landing on the hold, each unbroken
   second under it (`holdWeight`), the filled hold heavy, the mark's three
   beats.

   THE MORNING IS KEPT AT THE START OF THE MARK, in this browser (`onMark`),
   so closing the tab while the line draws still leaves a Sankalp Patra. The
   mark ends on the marigold press that shares the sheet.

   THE CROSS GOES WHILE THE MARK KEEPS THE MORNING, and comes back once it is
   done. Before the mark, leaving keeps nothing.

   THE COUNTDOWNS READ THE SAME CLOCK. The breath counts 4..1 in and 6..1
   out under its words, each number fading away across its second; the
   stillness's seconds cross-fade one into the next. Number and fade are both
   derived from `into` (src/lib/countdown.ts), so nothing runs a timer of its
   own and nothing can drift from the river.

   REDUCED MOTION is honoured throughout: the river stands still, the gauge's
   dot stops pulsing, the breath becomes two words over plain numbers, the
   stillness shows plain numbers, and the mark's line and seal simply appear.
   --------------------------------------------------------------------------- */

type Copy = (typeof todayContent)["en"];

type Reading = {
  water: string;
  ghat: string;
  city: string;
  /** The morning's percentile and band; null on the week's usual flow. */
  percentile: number | null;
  band: FlowBand | null;
  /** The exact figure and rank, "797 m³/s, higher than on 86% of days this time of year". */
  figure: string;
  /** "3,880 km from you", or null without a place. */
  distance: string | null;
};

/** The sitting's sound, as the page wires it (src/lib/web/sound.ts). */
export type SittingSound = {
  /** Sounds the change of part; returns a cancel for the cues still waiting. */
  cues(from: Phase, to: Phase): () => void;
  pause(): void;
  resume(): Promise<AudioState>;
  /** Inside a tap: opens the sound again after a phone kept it. */
  unlock(): AudioState;
};

/** The sitting's touch, as the page wires it (src/lib/web/touch.ts). */
export type SittingTouch = {
  /** `inGesture` when the call runs inside the person's own press. */
  weight(w: TouchWeight, inGesture?: boolean): void;
  done(): void;
};

/** How far the river swells on the breath: a very low river barely, a very high one most. */
const SWELL: Record<FlowBand, number> = { slack: 0.1, low: 0.15, usual: 0.2, full: 0.25, spate: 0.3 };

/* The stillness tones as custom properties, so the leave cross and Next can
   name them in classes and carry a press state on the dark ground. */
const STILL_VARS = {
  "--still-edge": STILLNESS_INK.edge,
  "--still-dim": STILLNESS_INK.dim,
  "--still-line": STILLNESS_INK.line,
} as React.CSSProperties;

/** The river's height at the foot of a part, and in the breath its share of the screen. */
const FOOT = 150;
const BREATH_SHARE = 0.5;

/** The capitals headline in the landing's cut. Devanagari takes its own leading and no case. */
function caps(lang: Lang): { className: string; style: React.CSSProperties } {
  const hi = lang === "hi";
  return {
    className: `display ${hi ? "" : "uppercase"}`,
    style: { fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" },
  };
}

export function Sitting({
  lang,
  t,
  reading,
  sankalp,
  names,
  waterSlug,
  leaveHref,
  reducedMotionDefault = false,
  speed = 1,
  start,
  onMark,
  onBegin,
  sound,
  touch,
  markNote,
}: {
  lang: Lang;
  t: Copy;
  reading: Reading;
  sankalp: string;
  names: string[];
  /** One of six, and the only thing measurement is told about a morning. */
  waterSlug: string;
  /** Where the corner cross goes. Leaving before the mark keeps nothing. */
  leaveHref: string;
  reducedMotionDefault?: boolean;
  /**
   * How many times faster than real time the clock runs. Always 1 in
   * production; the page refuses to pass anything else there. 0 stops the
   * clock, for a still picture of one part.
   */
  speed?: number;
  /** Where the machine starts: past the ready screen when nothing waits for a tap, or a still picture. */
  start?: SittingState;
  /** Keeps the morning as the mark begins, and says which morning it is. */
  onMark: () => { entry: PatraEntry; isNew: boolean };
  /** Runs inside the Begin tap, before the reading: where the sound opens. */
  onBegin?: () => void;
  sound?: SittingSound;
  touch?: SittingTouch;
  /** A quiet line under the share press once the mark is done. */
  markNote?: React.ReactNode;
}) {
  /* One reducer holds the phase, the seconds into it and the held seconds,
     and every change to them goes through `step`. */
  const [state, dispatch] = useReducer(step, start ?? INITIAL);
  const [entry, setEntry] = useState<PatraEntry | null>(null);
  const [muted, setMuted] = useState(false);
  const { phase, into, held } = state;
  const running = phase !== "ready" && phase !== "done";
  const begun = phase !== "ready";
  const holding = useRef(false);
  const hidden = useRef(false);
  const minted = useRef(false);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const [screen, setScreen] = useState(844);

  /* The latest sound and touch, read from effects that must not re-run when
     a parent re-renders with a new object. */
  const soundRef = useRef(sound);
  const touchRef = useRef(touch);
  const onMarkRef = useRef(onMark);
  useEffect(() => {
    soundRef.current = sound;
    touchRef.current = touch;
    onMarkRef.current = onMark;
  });

  const reduced =
    reducedMotionDefault ||
    (typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  /* --- the clock -------------------------------------------------------- */
  useEffect(() => {
    if (!running || speed === 0) return;

    let frame = 0;
    let last = performance.now();
    let stopped = false;

    const tick = (now: number) => {
      if (stopped) return;
      const delta = ((now - last) / 1000) * speed;
      last = now;

      /* A hidden page counts nothing; some browsers keep painting frames
         for a hidden page, so the clock checks rather than trusting them. */
      if (!hidden.current) dispatch({ type: "tick", delta, holding: holding.current });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    /* `last` is reset on return, so the time away is never counted. */
    const onVisibility = () => {
      if (document.visibilityState === "visible") last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [running, speed]);

  /* --- a hidden page: the clock and the sound stop, and come back -------- */
  useEffect(() => {
    if (!begun) return;
    let live = true;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hidden.current = true;
        holding.current = false;
        soundRef.current?.pause();
        return;
      }
      hidden.current = false;
      const s = soundRef.current;
      if (!s) return;
      void s.resume().then((now) => {
        if (live) setMuted(now === "interrupted");
      });
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [begun]);

  /* --- the bell follows the parts ---------------------------------------- */
  const heard = useRef<Phase>("ready");
  const cancelCues = useRef<() => void>(() => {});
  useEffect(() => {
    const from = heard.current;
    if (from === phase) return;
    heard.current = phase;
    cancelCues.current();
    cancelCues.current = soundRef.current?.cues(from, phase) ?? (() => {});
    // The ink has filled: the thumb feels the sankalp land, firmer than the press that began it.
    if (from === "hold" && phase === "stillness") touchRef.current?.weight("heavy");
  }, [phase]);
  useEffect(() => () => cancelCues.current(), []);

  /* --- the hand: each second of the breath, each unbroken second held ---- */
  const second = Math.floor(into + 1e-6);
  useEffect(() => {
    if (phase !== "breath") return;
    const w = breathWeight(second);
    if (w) touchRef.current?.weight(w);
  }, [phase, second]);

  const heldSecond = Math.floor(held + 1e-6);
  useEffect(() => {
    if (phase !== "hold" || heldSecond <= 0) return;
    touchRef.current?.weight(holdWeight(heldSecond));
  }, [phase, heldSecond]);

  /* --- the screen stays awake ------------------------------------------- */
  useEffect(() => {
    if (!running) return;

    let released = false;

    const take = async () => {
      try {
        wakeLock.current = await navigator.wakeLock?.request("screen");
      } catch {
        /* Unsupported, or refused because the battery is low. The sitting
           works either way; the screen may simply dim. */
      }
    };

    void take();

    const reacquire = () => {
      if (document.visibilityState === "visible" && !released) void take();
    };
    document.addEventListener("visibilitychange", reacquire);

    return () => {
      released = true;
      document.removeEventListener("visibilitychange", reacquire);
      void wakeLock.current?.release().catch(() => {});
      wakeLock.current = null;
    };
  }, [running]);

  /* --- the sheet over the page: the body must not scroll under it, and the
         breath's river is half of whatever screen this is ------------------ */
  useEffect(() => {
    if (!begun) return;
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const measure = () => setScreen(window.innerHeight);
    measure();
    window.addEventListener("resize", measure);
    return () => {
      document.body.style.overflow = was;
      window.removeEventListener("resize", measure);
    };
  }, [begun]);

  /* --- the morning is kept as the mark begins ---------------------------- */
  useEffect(() => {
    if (phase !== "mark" || minted.current) return;
    minted.current = true;
    const made = onMarkRef.current();
    setEntry(made.entry);
    touchRef.current?.done();
  }, [phase]);

  const hold = useCallback((down: boolean) => {
    if (down && !holding.current) touchRef.current?.weight("light", true);
    holding.current = down;
  }, []);

  const next = useCallback(() => {
    track("sitting_next", { water: waterSlug, lang, from: phase });
    dispatch({ type: "next" });
  }, [phase, waterSlug, lang]);

  /* Inside the tap: the sound opens again, and the line goes. */
  const wake = useCallback(() => {
    const s = soundRef.current;
    if (!s) return;
    s.unlock();
    setMuted(false);
    void s.resume().then((now) => setMuted(now === "interrupted"));
  }, []);

  const head = caps(lang);

  /* --- before it begins: in the flow of the page, under the masthead ------ */
  if (phase === "ready") {
    const [lead, tail] = t.begin.ready.split("{river}");
    return (
      <div className="mx-auto max-w-md overflow-x-clip px-5 pt-8 pb-10 sm:pt-12" data-sitting data-speed={speed} data-phase={phase}>
        <h1 className={`${head.className} text-[2.35rem] min-[380px]:text-[2.5rem]`} style={head.style}>
          {lead}
          <span className="text-sindoor">{reading.water}</span>
          {tail}
        </h1>
        <p className="mt-3 text-[0.875rem] leading-[1.45] text-ink2">
          {reading.ghat}, {reading.city}
        </p>
        {/* How far the water is from here, when the sheet has a place. */}
        {reading.distance && <p className="text-[0.875rem] leading-[1.45] text-ink2">{reading.distance}</p>}

        <Band className="mt-5">{t.begin.band}</Band>

        <RiverHorizon height={120} className="mt-8" />

        <button
          type="button"
          onClick={() => {
            /* The sound opens here, synchronously inside the tap: Safari
               allows audio only from a gesture. */
            onBegin?.();
            track("sitting_start", { water: waterSlug, lang });
            dispatch({ type: "start" });
          }}
          className={buttonClass("solid", "mt-6 w-full")}
          data-begin
        >
          <span>{t.begin.cta}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    );
  }

  /* --- the sheet: every part from here on fills the screen ---------------- */
  const stillness = phase === "stillness";
  const breathing = phase === "breath";
  const skippable = phase === "reading" || breathing || stillness;
  const swell = SWELL[reading.band ?? "usual"];
  const riverHeight = breathing ? Math.round(screen * BREATH_SHARE) : FOOT;

  return (
    <div
      className={`sheet-in fixed inset-0 z-50 flex flex-col ${stillness ? "" : "bg-paper text-ink"}`}
      style={stillness ? { backgroundColor: STILLNESS, color: STILLNESS_INK.mute } : undefined}
      data-sitting
      data-speed={speed}
      data-phase={phase}
    >
      <div
        className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-5"
        style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}
      >
        {/* The bar and the cross. In the stillness they take their own dim
            tones: the day's ink vanishes on the dark ground. */}
        <div className="flex items-start gap-4">
          <div className="flex-1 pt-4">
            <StoryBar t={t} state={state} dark={stillness} />
            {/* The name of the part, in the small voice. */}
            <p className={`mt-3 text-sm ${stillness ? "" : "text-ink2"}`} style={stillness ? { color: STILLNESS_INK.dim } : undefined}>
              {labelFor(t, phase)}
            </p>
            {/* The phone kept the sound after a lock: one quiet line, and
                its tap opens the sound again. The clock never waits for it. */}
            {muted && (
              <button
                type="button"
                onClick={wake}
                className={`-ml-2 inline-flex min-h-[44px] items-center px-2 text-sm underline underline-offset-4 ${
                  stillness
                    ? "text-[var(--still-dim)] active:bg-[var(--still-edge)] active:text-[var(--still-line)]"
                    : "text-ink2 active:bg-ink active:text-paper"
                }`}
                style={stillness ? STILL_VARS : undefined}
                data-tap-for-sound
              >
                {SIT_COPY[lang].tapForSound}
              </button>
            )}
          </div>
          {phase !== "mark" && (
            <Link
              href={leaveHref}
              aria-label={t.leave}
              title={t.leave}
              className={`grid h-11 w-11 shrink-0 place-items-center border-[1.5px] ${
                stillness
                  ? "border-[var(--still-edge)] text-[var(--still-dim)] active:bg-[var(--still-edge)] active:text-[var(--still-line)]"
                  : "border-ink text-ink active:bg-ink active:text-paper"
              }`}
              style={stillness ? STILL_VARS : undefined}
              data-leave
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
                <path d="M4 4 L16 16 M16 4 L4 16" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </Link>
          )}
        </div>

        <div className={`flex flex-1 flex-col ${breathing ? "justify-end pb-6" : "justify-center pb-6"}`}>
          {phase === "reading" && (
            <div className="pull">
              <p className={`${head.className} text-[2.5rem] text-sindoor`} style={head.style}>
                {reading.water}
              </p>
              <p className="mt-2 text-[0.875rem] text-ink2">
                {reading.ghat}, {reading.city}
              </p>
              {/* How the river is running, in words, then the strip, then the
                  figure that proves it, small, for anyone who wants to check. */}
              <Gauge
                className="mt-7"
                percentile={reading.percentile}
                band={reading.band}
                lang={lang}
                figure={reading.figure}
                pulse
              />
            </div>
          )}

          {breathing && <BreathWords t={t} into={into} lang={lang} reduced={reduced} />}

          {phase === "hold" && <HoldScreen t={t} sankalp={sankalp} names={names} held={held} onHold={hold} />}

          {stillness && (
            <div className="pull flex flex-col items-center text-center">
              <p className="display text-[1.6rem] leading-[1.3]" style={{ color: STILLNESS_INK.line }}>
                {t.stillness.line}
              </p>
              <StillSeconds into={into} reduced={reduced} />
              <p className="mt-4 text-sm" style={{ color: STILLNESS_INK.dim }}>
                {t.stillness.note}
              </p>
            </div>
          )}

          {(phase === "mark" || phase === "done") && (
            <div className="pull">
              <div className="flex items-start justify-between gap-4">
                <p className={`${head.className} text-[2.35rem]`} style={head.style}>
                  {t.mark.done}
                </p>
                {/* The morning badge, from the second morning on. */}
                {entry && (
                  <Seal kind="morning" n={entry.morningNo} lang={lang} stamp={phase === "mark" && !reduced} className="-mt-1" />
                )}
              </div>
              <MarkLine reduced={reduced || phase === "done"} into={into} />
              {/* On the 11th, 21st, 40th and 108th morning, one register line. */}
              {entry && isNamedCount(entry.morningNo) && (
                <p className="display mt-4 text-[1.375rem] leading-[1.25]" style={{ fontWeight: 700 }} data-count-line>
                  {markCountLine(entry.morningNo, lang)}
                </p>
              )}

              {entry && (
                <>
                  {/* The day's sheet, shown before it is sent, and the press that sends it. */}
                  <div className="mt-7 flex items-end gap-4">
                    <div className="w-[84px] shrink-0 border-[1.5px] border-ink">
                      <SheetImage
                        name={entry.imageUri}
                        day={entry.day}
                        lang={lang}
                        thumb
                        alt={SHEET_COPY[lang].alt.replace("{date}", shortDate(entry.day, lang))}
                      />
                    </div>
                    <p className="flex-1 text-[0.9375rem] leading-[1.45] text-ink2">{t.mark.after}</p>
                  </div>
                  <div className="mt-3" data-share>
                    <ShareSheet day={entry.day} lang={lang} />
                  </div>
                  {phase === "done" && markNote}
                </>
              )}
            </div>
          )}
        </div>

        {/* Next, quiet, at the foot where the thumb is: on the parts that
            may be left early. It stands clear of the sun on the horizon. */}
        {skippable && (
          <div className="flex justify-end pb-10">
            <button
              type="button"
              onClick={next}
              className={
                stillness
                  ? "inline-flex min-h-[44px] items-center px-2 font-bold text-[var(--still-dim)] active:bg-[var(--still-edge)] active:text-[var(--still-line)]"
                  : buttonClass("quiet", "px-2")
              }
              style={stillness ? STILL_VARS : undefined}
              data-next
            >
              {t.next}
            </button>
          </div>
        )}
      </div>

      {/* The river at the foot of every part; in the breath it takes half
          the screen and breathes; in the stillness it is the night river. */}
      <div
        className="shrink-0"
        style={
          breathing
            ? ({
                "--breathe-low": (1 - swell).toFixed(2),
                "--breathe-high": (1 + swell).toFixed(2),
                "--breathe-at": (into % (BREATH.in + BREATH.out)).toFixed(2),
                "--breathe-play": "paused",
              } as React.CSSProperties)
            : undefined
        }
      >
        <RiverHorizon
          height={riverHeight}
          night={stillness}
          breathe={breathing}
          className="w-full"
        />
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </div>
    </div>
  );
}

/**
 * Five segments for the five parts, filling left to right, the way a story
 * bar does. The hold's segment fills with the thumb rather than the clock.
 * Widths are rounded numbers from the machine, so the server and the browser
 * print the same markup.
 */
function StoryBar({ t, state, dark = false }: { t: Copy; state: SittingState; dark?: boolean }) {
  const fills = progress(state);
  const n = partNumber(state.phase);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={LIMB_ORDER.length}
      aria-valuenow={n}
      aria-valuetext={t.partOf.replace("{n}", String(n)).replace("{total}", String(LIMB_ORDER.length))}
      className="flex gap-1.5"
      data-story-bar
    >
      {LIMB_ORDER.map((limb, i) => (
        <div
          key={limb}
          className={`h-[3px] flex-1 ${dark ? "" : "bg-rule"}`}
          style={dark ? { backgroundColor: STILLNESS_INK.track } : undefined}
          data-segment={limb}
        >
          <div
            className={`h-full ${dark ? "" : "bg-ink"}`}
            style={{ width: `${(fills[i] * 100).toFixed(1)}%`, ...(dark ? { backgroundColor: STILLNESS_INK.dim } : {}) }}
          />
        </div>
      ))}
    </div>
  );
}

/** The heading over each part. "hold" is the sankalp's key; "done" has none. */
function labelFor(t: Copy, phase: Phase): string {
  switch (phase) {
    case "reading":
      return t.reading.label;
    case "breath":
      return t.breath.label;
    case "hold":
      return t.vow.label;
    case "stillness":
      return t.stillness.label;
    case "mark":
    case "done":
    default:
      return t.mark.label;
  }
}

/**
 * "Breathe in" and "Breathe out" over the river, in capitals, Out in teal,
 * and under them the seconds of that half of the breath: 4..1 in, 6..1 out.
 * The words cross-fade and each number fades away across its second, all on
 * the sitting's clock, the same clock that scrubs the river's swell. Under
 * reduced motion the numbers stand at full ink.
 */
function BreathWords({ t, into, lang, reduced }: { t: Copy; into: number; lang: Lang; reduced: boolean }) {
  const { rising, n, frac } = breathCount(into);
  const head = caps(lang);
  const size = lang === "hi" ? "text-[2.6rem]" : "text-[2.35rem] min-[380px]:text-[2.6rem]";
  return (
    <div className="pull text-center">
      <div className={`relative ${lang === "hi" ? "h-[3.4rem]" : "h-[2.6rem]"}`}>
        <p
          className={`${head.className} settle absolute inset-x-0 ${size} ${rising ? "opacity-100" : "opacity-0"}`}
          style={head.style}
          aria-hidden={!rising}
        >
          {t.breath.in}
        </p>
        <p
          className={`${head.className} settle absolute inset-x-0 ${size} text-teal ${rising ? "opacity-0" : "opacity-100"}`}
          style={head.style}
          aria-hidden={rising}
        >
          {t.breath.out}
        </p>
      </div>
      <p
        className={`display tabular mt-4 text-[2.6rem] leading-none ${rising ? "text-ink2" : "text-teal"}`}
        style={{ opacity: reduced ? 1 : fadeAway(frac) }}
        aria-hidden="true"
        data-count={n}
      >
        {n}
      </p>
    </div>
  );
}

/**
 * The stillness's seconds left, in dim ink. Each number stands for most of
 * its second and cross-fades into the next over the last of it, on the
 * sitting's clock, so the count reads as a slow tide rather than a jump.
 * Under reduced motion the plain number stands alone.
 */
function StillSeconds({ into, reduced }: { into: number; reduced: boolean }) {
  const c = stillCount(SITTING.stillness, into);
  const shown = reduced ? { ...c, next: null, nowOpacity: 1, nextOpacity: 0 } : c;
  return (
    <p
      className="display tabular relative mt-6 text-[3.6rem] leading-none"
      style={{ color: STILLNESS_INK.dim }}
      aria-live="off"
      data-remaining={c.now}
    >
      <span className="inline-block" style={{ opacity: shown.nowOpacity }}>
        {shown.now}
      </span>
      {shown.next !== null && shown.nextOpacity > 0 ? (
        <span aria-hidden="true" className="absolute inset-0 block text-center" style={{ opacity: shown.nextOpacity }}>
          {shown.next}
        </span>
      ) : null}
    </p>
  );
}

/**
 * The sankalp: the household's names, the person's own words, and the hold.
 * The hold is the press (spec 5.1) with a paper face: the thumb sinks it,
 * and sindoor fills it left to right over the hold's eleven seconds. It
 * drains the moment the thumb lifts. The white words are the ink words
 * clipped to the fill, so they read on both grounds.
 */
function HoldScreen({
  t,
  sankalp,
  names,
  held,
  onHold,
}: {
  t: Copy;
  sankalp: string;
  names: string[];
  held: number;
  onHold: (down: boolean) => void;
}) {
  const filled = Math.min(held / SITTING.hold, 1);
  const pressing = held > 0;
  const words = filled >= 1 ? t.vow.done : pressing ? t.vow.holding : t.vow.hold;

  return (
    <div className="pull">
      <p className="text-[0.8125rem] leading-[1.45] text-ink2">{names.join(", ")}</p>
      <p className="display mt-3 text-[1.6rem] leading-[1.3]" style={{ fontWeight: 700 }}>
        {sankalp}
      </p>

      {/* A div with a button's role, not a <button>: Chrome wraps a button's
          children in an anonymous box, and the fill resolved against it. */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={() => onHold(true)}
        onPointerUp={() => onHold(false)}
        onPointerCancel={() => onHold(false)}
        onPointerLeave={() => onHold(false)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onHold(true);
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") onHold(false);
        }}
        onContextMenu={(e) => e.preventDefault()}
        className={buttonClass("solid", "mt-8 flex w-full touch-none justify-center overflow-hidden text-center")}
        style={{
          backgroundColor: "var(--paper)",
          color: "var(--ink)",
          ...(pressing ? { transform: "translate(6px, 6px)", boxShadow: "none" } : {}),
        }}
        data-holding={pressing ? "1" : undefined}
        aria-label={t.vow.hold}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-sindoor"
          style={{ transform: `scaleX(${filled.toFixed(3)})`, transformOrigin: "0 50%" }}
          data-ink
        />
        <span className="relative">{words}</span>
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-white"
          style={{ clipPath: `inset(0 ${((1 - filled) * 100).toFixed(2)}% 0 0)` }}
        >
          {words}
        </span>
      </div>
    </div>
  );
}

/** One ink line, writing itself across the mark's twenty seconds. */
function MarkLine({ reduced, into }: { reduced: boolean; into: number }) {
  const width = reduced ? 1 : Math.min(into / SITTING.mark, 1);
  return (
    <div className="mt-5 h-[2px] w-full" aria-hidden="true" data-mark-line>
      <div className="h-full bg-ink" style={{ transform: `scaleX(${width.toFixed(3)})`, transformOrigin: "0 50%" }} />
    </div>
  );
}
