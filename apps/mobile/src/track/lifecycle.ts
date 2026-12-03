import * as Application from "expo-application";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { isSecondSession, useDevice } from "~/store/device";
import { phoneZone } from "~/sitting/useSitting";
import { flush, touchDevice, trackOnce } from "~/track/track";

/* What the app reports on its own: the first open, the second session, and a
   flush on launch and on every return to the foreground. */

/** The Android Install Referrer, read once on the first launch. iOS and the web have none. */
async function readInstallRef(): Promise<void> {
  const device = useDevice.getState();
  if (device.installRefRead) return;
  if (Platform.OS !== "android") {
    device.setInstallRef(undefined);
    return;
  }
  try {
    device.setInstallRef((await Application.getInstallReferrerAsync()) || undefined);
  } catch {
    // The Play Store did not answer; the install goes without a source.
    device.setInstallRef(undefined);
  }
}

/** One open of the app: note the day, queue what is due, send. */
export async function onOpen(now = new Date()): Promise<void> {
  const device = useDevice.getState();
  if (!device.id) return;
  device.noteOpen(now, phoneZone());
  if (!device.fired.includes("first_open")) {
    await readInstallRef();
    trackOnce("first_open");
  }
  if (isSecondSession(useDevice.getState().sessions)) trackOnce("second_session");
  // The device goes out on every open, so its last-seen moves on an open with no events.
  touchDevice();
  await flush();
}

/** True while this is the app's second day of use. The account prompt reads it to open on that session. */
export function useSecondSession(): boolean {
  return useDevice((s) => isSecondSession(s.sessions));
}

/** Runs onOpen at launch and whenever the app comes back to the front. */
export function useTrackLifecycle(): void {
  useEffect(() => {
    const open = () => void onOpen().catch((e: unknown) => console.warn("track: not sent", e));
    open();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") open();
    });
    return () => sub.remove();
  }, []);
}
