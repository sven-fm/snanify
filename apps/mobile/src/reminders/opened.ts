import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";

/* A reminder says "your snan", so a tap on one lands on the Snan tab with Begin
   under the thumb, wherever the app was left. Once per reminder: a cold start
   reads the tap that launched it, and the same tap is not taken again. */

let handled: string | null = null;

/** Where a tapped reminder goes. Exported for the test. */
export function openFromReminder(id: string): void {
  if (handled === id) return;
  handled = id;
  router.navigate("/");
}

export function useReminderTaps(): void {
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!last || last.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    openFromReminder(last.notification.request.identifier);
  }, [last]);
}
