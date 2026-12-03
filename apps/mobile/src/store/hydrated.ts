import { useEffect, useState } from "react";
import { useOccasionDates } from "~/reminders/dates";
import { useAccount } from "~/store/account";
import { useDevice } from "~/store/device";
import { usePatras } from "~/store/patras";
import { useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { useQueue } from "~/track/track";

const STORES = [useAccount, useDevice, useProfile, usePatras, useSettings, useOccasionDates, useQueue];

function allHydrated(): boolean {
  return STORES.every((s) => s.persist.hasHydrated());
}

/** True once every persisted store has read AsyncStorage. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(allHydrated);
  useEffect(() => {
    if (allHydrated()) {
      setReady(true);
      return;
    }
    const off = STORES.map((s) => s.persist.onFinishHydration(() => setReady(allHydrated())));
    setReady(allHydrated());
    return () => off.forEach((f) => f());
  }, []);
  return ready;
}
