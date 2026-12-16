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
   the ones the phone holds. A browser schedules nothing.

   ON ANDROID. The "reminders" channel is made (or renamed into the person's
   language) at the head of every run, before a single date is set. Its
   importance is DEFAULT: a sound and a line in the shade, and no banner over
   the screen at five in the morning. The icon's marigold comes from the
   expo-notifications plugin colour in app.json.

   expo-notifications keeps each date in its own store and sets it again after
   a restart or an update of the app (RECEIVE_BOOT_COMPLETED, in its manifest).
   A date fires to the minute when the phone allows exact alarms; otherwise
   Android delivers it within about an hour. Android 12 and 13 allow them to an
   app that declares SCHEDULE_EXACT_ALARM; Android 14 and later leave it to
   the person, under "Alarms and reminders", so the app asks there once, right
   after the phone allows reminders. Sixty dates sit far under AlarmManager's
   own limit of 500 per app. */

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

/** Whether the phone will still show its own question. After a refusal it asks no second time. */
export async function remindersCanAsk(): Promise<boolean> {
  if (!native()) return false;
  const now = await Notifications.getPermissionsAsync();
  return !now.granted && now.canAskAgain;
}

/** Ask the phone. The after-snan screen and the Muhurat tab call this. */
export async function askForReminders(): Promise<boolean> {
  if (!native()) return false;
  const granted = (await Notifications.requestPermissionsAsync()).granted;
  if (granted) {
    trackOnce("reminders_granted");
    await askForExactTiming();
  }
  return granted;
}

/**
 * On Android, once: the system's "Alarms and reminders" page, so a reminder
 * fires on the minute of the muhurat. Asks only where the person can still
 * switch it on (the app declares SCHEDULE_EXACT_ALARM and the phone has it
 * off); resolves when they come back. Any failure keeps the approximate time.
 */
export async function askForExactTiming(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    const now = await Notifications.getExactAlarmPermissionsAsync();
    if (now.granted || !now.canAskAgain) return;
    await Notifications.requestExactAlarmPermissionsAsync();
  } catch (e: unknown) {
    console.warn("reminders: exact timing stays with the phone", e);
  }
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
