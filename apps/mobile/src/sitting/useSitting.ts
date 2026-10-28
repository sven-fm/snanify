import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AppState } from "react-native";
import { INITIAL, readTithi, step, type GhatId, type SittingState } from "@/shared/app";
import type { AppWater } from "@/lib/app-rivers";
import { getLocales } from "expo-localization";
import { deviceLang } from "~/i18n/lang";
import { patraModel } from "~/patra/model";
import { usePatras, type PatraEntry } from "~/store/patras";
import { profileOf, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

/* The sitting's clock on the phone. Every change of state goes through the
   shared machine's `step()`; this hook only feeds it one-second ticks, the
   thumb, Next and the cross.

   THE CLOCK STOPS WHILE THE APP IS AWAY. A locked phone or a call pauses the
   sitting where it stood; it resumes on return and never restarts.

   THE HOLD COUNTS FROM THE THUMB. A press restarts the one-second clock, so the
   eleven seconds start when the thumb lands, not at the clock's next beat.

   THE MORNING IS RECORDED AS THE MARK BEGINS, once, in the phone's zone at that
   moment: one Patra a day, any number of sittings. The cross leaves before the
   mark and records nothing. */

const TICK_MS = 1000;

/** The water and its reading for this sitting. */
export type SittingToday = { water: GhatId; reading: AppWater["reading"] };

/** The phone's own zone, read at the moment it is needed. */
export function phoneZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/**
 * Draw the new day's Patra in the background and keep its image on the entry.
 * Called once, when the mark makes a new day's entry. The sitting never waits
 * for it: a failure is logged and leaves imageUri null, for a later draw to fill.
 * The renderer is required here, not imported above, so Skia loads only when a
 * sheet is drawn (the web build has no CanvasKit until asked).
 */
function startPatraRender(entry: PatraEntry): void {
  try {
    const lang = useSettings.getState().lang ?? deviceLang(getLocales());
    const model = patraModel({ entry, profile: profileOf(useProfile.getState()), lang, now: new Date() });
    Promise.resolve()
      .then(() => {
        const { renderPatra } = require("~/patra/render") as typeof import("~/patra/render");
        return renderPatra(model, entry.day);
      })
      .then((uri) => usePatras.getState().setImage(entry.day, uri))
      .catch((error: unknown) => console.warn("patra: the sheet was not drawn", error));
  } catch (error) {
    console.warn("patra: the sheet was not drawn", error);
  }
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

  const running = !left && active && state.phase !== "ready" && state.phase !== "done";

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => setActive(isActive(s)));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => dispatch({ type: "tick", delta: 1, holding: holding.current }), TICK_MS);
    return () => clearInterval(id);
  }, [running, beat]);

  useEffect(() => {
    if (state.phase !== "mark" || recorded.current || left) return;
    recorded.current = true;
    const at = new Date();
    const { water, reading } = todayRef.current;
    const made = usePatras.getState().mark({
      at,
      timeZone: phoneZone(),
      water,
      tithi: { ...readTithi(at).name },
      // The day's occasion arrives with the reminders (Task 13).
      occasion: null,
      reading,
    });
    setEntry(made.entry);
    if (made.isNew) startPatraRender(made.entry);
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
    setLeft(true);
  }, []);

  return { state, entry, next, holdStart, holdEnd, leave };
}
