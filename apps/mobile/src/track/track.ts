import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Application from "expo-application";
import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import { getLocales } from "expo-localization";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { EventName } from "@/db/app-schema";
import type { IngestInput } from "@/lib/app-events";
import { deviceLang } from "~/i18n/lang";
import { phoneZone } from "~/sitting/useSitting";
import { useDevice } from "~/store/device";
import { useSettings } from "~/store/settings";

/* What the app reports: a persisted queue and one flush that posts it.

   EACH EVENT GETS ITS ID WHEN IT IS QUEUED, never when it is sent. The server
   keeps one row per id, so a batch that was delivered but whose answer was lost
   lands once when it is sent again.

   NOTHING PERSONAL TRAVELS IN AN EVENT. Props are the water's slug, a morning
   number, a source: never a name, the sankalp or a coordinate. */

export const ORIGIN = process.env.EXPO_PUBLIC_API_ORIGIN || "https://www.snanify.com";
export const EVENTS_URL = `${ORIGIN}/api/app/v1/events`;

/** The intake takes at most this many events a post. */
export const BATCH = 50;

/** The queue holds at most this many events; a phone offline for months drops its oldest. */
const QUEUE_CAP = 500;

const TIMEOUT_MS = 10_000;

export type Props = Record<string, string | number | boolean>;
export type Queued = { id: string; name: EventName; at: string; props?: Props };

type QueueStore = {
  events: Queued[];
  push: (e: Queued) => void;
  drop: (ids: string[]) => void;
};

export const useQueue = create<QueueStore>()(
  persist(
    (set) => ({
      events: [],
      push: (e) => set((s) => ({ events: [...s.events, e].slice(-QUEUE_CAP) })),
      drop: (ids) => set((s) => ({ events: s.events.filter((e) => !ids.includes(e.id)) })),
    }),
    {
      name: "snanify.track",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // An event queued before the stored queue is read stays, after the stored ones.
      merge: (saved, current) => {
        const stored = (saved as Partial<QueueStore> | undefined)?.events ?? [];
        const ids = new Set(stored.map((e) => e.id));
        return { ...current, events: [...stored, ...current.events.filter((e) => !ids.has(e.id))].slice(-QUEUE_CAP) };
      },
    },
  ),
);

/** Queue one event. The id and the time are fixed now. */
export function track(name: EventName, props?: Props): void {
  useQueue.getState().push({
    id: Crypto.randomUUID(),
    name,
    at: new Date().toISOString(),
    ...(props ? { props } : {}),
  });
}

/** Queue an event that happens once per install, and never again after it has. */
export function trackOnce(name: EventName, props?: Props): void {
  const device = useDevice.getState();
  if (device.fired.includes(name)) return;
  device.markFired(name);
  track(name, props);
}

/** The consent the device record carries. Until the person answers it is "denied", the cautious reading. */
export function consentFor(): IngestInput["device"]["consent"] {
  const { consent, consentRequired } = useDevice.getState();
  if (consent) return consent;
  return consentRequired === false ? "not-required" : "denied";
}

const text = (v: string | null | undefined) => (v ? v.slice(0, 100) : "unknown");

/** The device block, as the intake wants it. */
export function deviceBlock(): IngestInput["device"] {
  const { id, installRef } = useDevice.getState();
  const locales = getLocales();
  return {
    id,
    platform: Platform.OS,
    model: text(Device.modelName),
    osVersion: text(Device.osVersion),
    appVersion: text(Application.nativeApplicationVersion),
    locale: text(locales[0]?.languageTag),
    lang: useSettings.getState().lang ?? deviceLang(locales),
    timeZone: text(phoneZone()),
    ...(installRef ? { installRef: installRef.slice(0, 100) } : {}),
    consent: consentFor(),
  };
}

/** "sent": the intake took them. "rejected": a 400, the batch can never be accepted. "retry": offline, 429 or 5xx. */
type Outcome = "sent" | "rejected" | "retry";

async function post(events: Queued[]): Promise<Outcome> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const body: IngestInput = { device: deviceBlock(), events };
    const res = await fetch(EVENTS_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    if (res.status === 400) return "rejected";
    if (!res.ok) return "retry";
    const answer = (await res.json()) as { consentRequired?: unknown };
    if (typeof answer.consentRequired === "boolean") useDevice.getState().setConsentRequired(answer.consentRequired);
    return "sent";
  } catch {
    return "retry";
  } finally {
    clearTimeout(timer);
  }
}

/** Set when the device record changed and has not gone out yet. */
let stale = false;

/** Have the next flush send the device record even when the queue is empty (a changed consent). */
export function touchDevice(): void {
  stale = true;
}

async function drain(): Promise<void> {
  // The device id is minted after hydration; a post before it would be refused.
  if (!useDevice.getState().id) return;
  for (;;) {
    const batch = useQueue.getState().events.slice(0, BATCH);
    if (batch.length === 0 && !stale) return;
    const sentConsent = consentFor();
    const outcome = await post(batch);
    if (outcome === "retry") return;
    if (outcome === "rejected") console.warn("track: the intake refused a batch, dropped", batch.length);
    stale = false;
    useQueue.getState().drop(batch.map((e) => e.id));
    // Sent as "denied" and then told consent is not asked: send the device again with all it may carry.
    if (outcome === "sent" && sentConsent === "denied" && consentFor() === "not-required") stale = true;
    if (batch.length < BATCH && !stale) return;
  }
}

let chain: Promise<void> = Promise.resolve();

/**
 * Post the queue in batches of 50, the oldest first. A failed post keeps every
 * unsent event for the next flush. One flush runs at a time; a second call runs
 * after the first.
 */
export function flush(): Promise<void> {
  const run = chain.then(drain);
  chain = run.catch(() => {});
  return run;
}
