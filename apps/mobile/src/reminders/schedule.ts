import * as Notifications from "expo-notifications";
import { getLocales } from "expo-localization";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { REMINDERS } from "~/copy/reminders";
import { deviceLang, useLang } from "~/i18n/lang";
import { MAX_REMINDERS, planReminders, type Reminder } from "~/reminders/plan";
import { phoneZone } from "~/sitting/useSitting";
import { useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { trackOnce } from "~/track/track";

/* The reminders on the phone: local notifications from expo-notifications,
   each one a single date. Every run cancels everything and schedules the plan
   again, on every open and on every change, so the nearest sixty are always
   the ones the phone holds. A browser schedules nothing. */

const CHANNEL = "reminders";
/** Read at each call: a browser has no local notifications to hold. */
const native = () => Platform.OS === "ios" || Platform.OS === "android";

/** One run at a time: a second call waits for the first, so two plans never interleave. */
let queue: Promise<void> = Promise.resolve();

/** Cancel every pending reminder, then schedule these, at most sixty. */
export function schedule(reminders: Reminder[]): Promise<void> {
  if (!native()) return Promise.resolve();
  const run = queue.then(async () => {
    if (Platform.OS === "android") {
      const lang = useSettings.getState().lang ?? deviceLang(getLocales());
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: REMINDERS[lang].channel,
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const r of reminders.slice(0, MAX_REMINDERS)) {
      await Notifications.scheduleNotificationAsync({
        identifier: r.id,
        content: { title: r.title, body: r.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL },
      });
    }
  });
  queue = run.catch(() => {});
  return run;
}

/** Whether the phone already lets the app remind. Never asks. */
export async function remindersAllowed(): Promise<boolean> {
  if (!native()) return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Ask the phone. Only the after-snan screen calls this. */
export async function askForReminders(): Promise<boolean> {
  if (!native()) return false;
  const granted = (await Notifications.requestPermissionsAsync()).granted;
  if (granted) trackOnce("reminders_granted");
  return granted;
}

/** Plan from what the stores hold now and schedule it, when the phone allows reminders. */
export async function refreshReminders(now = new Date()): Promise<void> {
  if (!(await remindersAllowed())) return;
  const { water, place } = useProfile.getState();
  if (!water || !place) return;
  const { reminders, lang } = useSettings.getState();
  await schedule(
    planReminders({
      settings: reminders,
      place,
      timeZone: phoneZone(),
      water,
      lang: lang ?? deviceLang(getLocales()),
      now,
    }),
  );
}

function refreshSoon(): () => void {
  // After the frame: a new day in India works out the dates again, and the screen draws first.
  const id = setTimeout(() => refreshReminders().catch((e: unknown) => console.warn("reminders: not scheduled", e)), 0);
  return () => clearTimeout(id);
}

/** Schedules again on every open, and whenever the reminders, the water, the place or the language change. */
export function useReminderSchedule(): void {
  const reminders = useSettings((s) => s.reminders);
  const water = useProfile((s) => s.water);
  const place = useProfile((s) => s.place);
  const lang = useLang();

  useEffect(refreshSoon, [reminders, water, place, lang]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refreshSoon();
    });
    return () => sub.remove();
  }, []);
}
