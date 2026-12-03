import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { EventName } from "@/db/app-schema";
import { localDay } from "~/store/day";

/** The person's answer to the consent question, or null while it is unanswered. */
export type Consent = "granted" | "denied" | null;

/** Exactly two distinct days opened. */
export function isSecondSession(sessions: string[]): boolean {
  return new Set(sessions).size === 2;
}

type DeviceStore = {
  id: string;
  firstOpenAt: string;
  /** Local days on which the app was opened. */
  sessions: string[];
  consent: Consent;
  /** What the intake last said about asking: null until it has answered once. */
  consentRequired: boolean | null;
  /** The Android Install Referrer, read once on first launch; undefined elsewhere. */
  installRef: string | undefined;
  installRefRead: boolean;
  /** Events that fire once per install and have fired. */
  fired: EventName[];
  noteOpen: (at: Date, timeZone: string) => void;
  setConsent: (consent: Exclude<Consent, null>) => void;
  setConsentRequired: (required: boolean) => void;
  setInstallRef: (ref: string | undefined) => void;
  markFired: (name: EventName) => void;
};

export const useDevice = create<DeviceStore>()(
  persist(
    (set, get) => ({
      // Minted once, after hydration, only when nothing was saved (see onRehydrateStorage).
      id: "",
      firstOpenAt: "",
      sessions: [],
      consent: null,
      consentRequired: null,
      installRef: undefined,
      installRefRead: false,
      fired: [],
      noteOpen: (at, timeZone) => {
        const day = localDay(at, timeZone);
        if (!get().sessions.includes(day)) set({ sessions: [...get().sessions, day] });
      },
      setConsent: (consent) => set({ consent }),
      setConsentRequired: (consentRequired) => set({ consentRequired }),
      setInstallRef: (installRef) => set({ installRef, installRefRead: true }),
      markFired: (name) => {
        if (!get().fired.includes(name)) set({ fired: [...get().fired, name] });
      },
    }),
    {
      name: "snanify.device",
      version: 2,
      // Version 1 kept a boolean consent that nothing read; the question is asked afresh.
      migrate: (saved) => ({ ...(saved as object), consent: null }) as DeviceStore,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state && !state.id) {
          useDevice.setState({ id: Crypto.randomUUID(), firstOpenAt: new Date().toISOString() });
        }
      },
    },
  ),
);
