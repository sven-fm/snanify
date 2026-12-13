import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AppState } from "react-native";
import { INITIAL, readTithi, step, type GhatId, type Lang, type SittingState } from "@/shared/app";
import type { AppWater } from "@/lib/app-rivers";
import { backupNow } from "~/account/backup";
import { drawEntryImage } from "~/patra/draw";
import { occasionToday } from "~/reminders/plan";
import { pauseRiver, resumeRiver, startRiver, stopRiver } from "~/sitting/riverSound";
import { cuesFor, prepareSound, releaseSound, ring } from "~/sitting/sound";
import { tithiNames } from "~/sitting/tithi";
import { usePatras, type PatraEntry } from "~/store/patras";
import { useProfile } from "~/store/profile";
import { flush, track } from "~/track/track";

/* The sitting's clock on the phone. Every change of state goes through the
   shared machine's `step()`; this hook only feeds it one-second ticks, the
   thumb, Next and the cross.

   THE CLOCK STOPS WHILE THE APP IS AWAY. A locked phone or a call pauses the
   sitting where it stood; it resumes on return and never restarts.

   THE HOLD COUNTS FROM THE THUMB. A press restarts the one-second clock, so the
   eleven seconds start when the thumb lands, not at the clock's next beat.

   THE MORNING IS RECORDED AS THE MARK BEGINS, once, in the phone's zone at that
   moment: one Patra a day, any number of sittings. The cross leaves before the
   mark and records nothing.

   THE BELL FOLLOWS THE PARTS. Each change of part is compared with the last
   one heard (`heard`), so a sound rings once per change, whether the clock or
   Next made it, and never on a re-render. The cross silences what is still to
   come.

   THE RIVER RUNS UNDER ALL OF IT. The water's bed starts as the sitting opens,
   at the level of the day's flow, pauses with the clock and stops as the
   sitting closes or the cross is pressed.

   THE THUMB FEELS EVERY SECOND OF THE HOLD. Each unbroken second ticks, light
   at first and firmer as the ink fills (`holdTouch`), and the eleventh lands
   heavy as the sankalp is made. */

const TICK_MS = 1000;

/** The tick for the `held`th unbroken second of the hold: it firms as the ink fills. */
export function holdTouch(held: number): Haptics.ImpactFeedbackStyle {
  if (held <= 3) return Haptics.ImpactFeedbackStyle.Soft;
  if (held <= 7) return Haptics.ImpactFeedbackStyle.Light;
  return Haptics.ImpactFeedbackStyle.Medium;
}

/** The water and its reading for this sitting. */
export type SittingToday = { water: GhatId; reading: AppWater["reading"] };

/** The phone's own zone, read at the moment it is needed. */
export function phoneZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/** One test for "the app is in front", for the first value and every change. */
const isActive = (s: string | null | undefined) => s === "active";

const START: SittingState = step(INITIAL, { type: "start" });

export function useSitting(today: SittingToday): {
  state: SittingState;
  /** The day's Patra entry, once the mark has begun. */
  entry: PatraEntry | null;
  next(): void;
  holdStart(): void;
  holdEnd(): void;
  leave(): void;
} {
  const [state, dispatch] = useReducer(step, START);
  const [entry, setEntry] = useState<PatraEntry | null>(null);
  const [left, setLeft] = useState(false);
  const [active, setActive] = useState(isActive(AppState.currentState));
  /** Bumped by each press of the thumb, so the clock restarts with it. */
  const [beat, setBeat] = useReducer((n: number) => n + 1, 0);
  const holding = useRef(false);
  const recorded = useRef(false);
  const todayRef = useRef(today);
  todayRef.current = today;
  /** The day's occasion, worked out as the sitting opens. The mark only reads it. */
  const occasion = useRef<Record<Lang, string> | null>(null);

  const started = useRef(false);
  /** The last part the bell has answered; "ready" so the reading's opening rings too. */
  const heard = useRef<SittingState["phase"]>("ready");
  /** Sounds waiting a moment behind their change of part. */
  const waiting = useRef<ReturnType<typeof setTimeout>[]>([]);

  // The sitting opened. The ref guards the double effect of StrictMode, so one sitting counts once.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    track("snan_started", { water: todayRef.current.water });
  }, []);

  // The two sounds load as the sitting opens; whatever is still waiting goes when it closes.
  useEffect(() => {
    prepareSound();
    const { water, reading } = todayRef.current;
    startRiver(water, reading.kind === "modelled" ? reading.band : null);
    const timers = waiting.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      stopRiver();
      releaseSound();
    };
  }, []);

  useEffect(() => {
    const from = heard.current;
    const to = state.phase;
    if (from === to || left) return;
    heard.current = to;
    waiting.current.forEach(clearTimeout);
    waiting.current.length = 0;
    for (const cue of cuesFor(from, to)) {
      if (cue.after === 0) ring(cue.tone);
      else waiting.current.push(setTimeout(() => ring(cue.tone), cue.after));
    }
    // The ink has filled: the thumb feels the sankalp land, firmer than the press that began it.
    if (from === "hold" && to === "stillness") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
  }, [state.phase, left]);

  const running = !left && active && state.phase !== "ready" && state.phase !== "done";

  // One tick for each second the thumb has held, firmer as the ink fills.
  useEffect(() => {
    if (state.phase !== "hold" || state.held <= 0 || left) return;
    Haptics.impactAsync(holdTouch(state.held)).catch(() => {});
  }, [state.phase, state.held, left]);

  // The river stops with the clock and comes back with it.
  useEffect(() => {
    if (left) stopRiver();
    else if (active) resumeRiver();
    else pauseRiver();
  }, [active, left]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => setActive(isActive(s)));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => dispatch({ type: "tick", delta: 1, holding: holding.current }), TICK_MS);
    return () => clearInterval(id);
  }, [running, beat]);

  // After the first frame: a new day in India works out its dates, and the reading draws first.
  useEffect(() => {
    const id = setTimeout(() => {
      occasion.current = occasionToday(todayRef.current.water, new Date(), phoneZone());
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (state.phase !== "mark" || recorded.current || left) return;
    recorded.current = true;
    const at = new Date();
    const { water, reading } = todayRef.current;
    const zone = phoneZone();
    const made = usePatras.getState().mark({
      at,
      timeZone: zone,
      water,
      tithi: tithiNames(readTithi(at)),
      occasion: occasion.current,
      reading,
      sankalp: useProfile.getState().sankalp,
    });
    setEntry(made.entry);
    track("snan_done", { water, morning: made.entry.morningNo });
    flush().catch((e: unknown) => console.warn("track: not sent", e));
    // The sitting never waits for the sheet: a failure is logged and leaves imageUri null.
    if (made.isNew) drawEntryImage(made.entry).catch((error: unknown) => console.warn("patra: the sheet was not drawn", error));
    // A signed-in phone saves the new entry to its account; signed out, this returns at once.
    if (made.isNew) backupNow().catch((e: unknown) => console.warn("account: the backup is still on the phone", e));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [state.phase, left]);

  const next = useCallback(() => dispatch({ type: "next" }), []);

  const holdStart = useCallback(() => {
    if (holding.current) return;
    holding.current = true;
    setBeat();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const holdEnd = useCallback(() => {
    holding.current = false;
  }, []);

  const leave = useCallback(() => {
    holding.current = false;
    waiting.current.forEach(clearTimeout);
    waiting.current.length = 0;
    setLeft(true);
  }, []);

  return { state, entry, next, holdStart, holdEnd, leave };
}
