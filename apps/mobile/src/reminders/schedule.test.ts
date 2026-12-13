import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { askForExactTiming, askForReminders, schedule } from "~/reminders/schedule";
import type { Reminder } from "~/reminders/plan";

jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DATE: "date" },
  AndroidImportance: { DEFAULT: 3 },
  setNotificationChannelAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getExactAlarmPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  requestExactAlarmPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
}));

jest.mock("~/track/track", () => ({ trackOnce: jest.fn() }));

const N = Notifications as jest.Mocked<typeof Notifications>;

const reminders: Reminder[] = Array.from({ length: 70 }, (_, i) => ({
  id: `daily-${i}`,
  at: new Date(Date.UTC(2026, 10, 1 + i, 10)),
  kind: "daily",
  when: "morning",
  title: "Brahma muhurat begins",
  body: "Your Ganga snan. Three minutes, from home.",
}));

const os = Platform.OS;
const onPlatform = (value: string) => Object.defineProperty(Platform, "OS", { value, configurable: true });

afterEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(Platform, "OS", { value: os, configurable: true });
});

describe("schedule", () => {
  it("cancels everything, then schedules at most sixty single dates", async () => {
    const order: string[] = [];
    N.cancelAllScheduledNotificationsAsync.mockImplementation(async () => void order.push("cancel"));
    N.scheduleNotificationAsync.mockImplementation(async () => (order.push("schedule"), "id"));
    await schedule(reminders);
    expect(order[0]).toBe("cancel");
    expect(order.filter((o) => o === "schedule")).toHaveLength(60);
    expect(N.scheduleNotificationAsync.mock.calls[0][0]).toEqual({
      identifier: "daily-0",
      content: { title: "Brahma muhurat begins", body: "Your Ganga snan. Three minutes, from home." },
      trigger: { type: "date", date: reminders[0].at, channelId: "reminders" },
    });
  });

  it("schedules nothing in a browser", async () => {
    Object.defineProperty(Platform, "OS", { value: "web", configurable: true });
    await schedule(reminders);
    expect(N.cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled();
    expect(N.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("runs one plan at a time", async () => {
    const order: string[] = [];
    N.cancelAllScheduledNotificationsAsync.mockImplementation(async () => void order.push("cancel"));
    N.scheduleNotificationAsync.mockImplementation(async (r) => (order.push(r.identifier ?? ""), "id"));
    await Promise.all([schedule(reminders.slice(0, 2)), schedule(reminders.slice(2, 3))]);
    expect(order).toEqual(["cancel", "daily-0", "daily-1", "cancel", "daily-2"]);
  });
});

describe("the Android channel", () => {
  it("is made before a single date is set, at DEFAULT importance", async () => {
    onPlatform("android");
    const order: string[] = [];
    N.setNotificationChannelAsync.mockImplementation(async () => (order.push("channel"), null));
    N.cancelAllScheduledNotificationsAsync.mockImplementation(async () => void order.push("cancel"));
    N.scheduleNotificationAsync.mockImplementation(async () => (order.push("schedule"), "id"));
    await schedule(reminders.slice(0, 2));
    expect(order).toEqual(["channel", "cancel", "schedule", "schedule"]);
    expect(N.setNotificationChannelAsync).toHaveBeenCalledWith("reminders", expect.objectContaining({ importance: 3 }));
  });

  it("stays out of iOS", async () => {
    onPlatform("ios");
    await schedule(reminders.slice(0, 1));
    expect(N.setNotificationChannelAsync).not.toHaveBeenCalled();
  });
});

describe("exact timing on Android", () => {
  it("asks once the phone allows reminders, where the person can still switch it on", async () => {
    onPlatform("android");
    await expect(askForReminders()).resolves.toBe(true);
    expect(N.requestExactAlarmPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it("leaves it when exact timing is already on, or out of the person's reach", async () => {
    onPlatform("android");
    N.getExactAlarmPermissionsAsync.mockResolvedValueOnce({ granted: true, canAskAgain: true } as never);
    await askForExactTiming();
    N.getExactAlarmPermissionsAsync.mockResolvedValueOnce({ granted: false, canAskAgain: false } as never);
    await askForExactTiming();
    expect(N.requestExactAlarmPermissionsAsync).not.toHaveBeenCalled();
  });

  it("keeps the answer when the settings page fails, and asks nothing when reminders are refused", async () => {
    onPlatform("android");
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    N.requestExactAlarmPermissionsAsync.mockRejectedValueOnce(new Error("not declared"));
    await expect(askForReminders()).resolves.toBe(true);
    N.requestPermissionsAsync.mockResolvedValueOnce({ granted: false } as never);
    await expect(askForReminders()).resolves.toBe(false);
    expect(N.requestExactAlarmPermissionsAsync).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("asks nothing on iOS", async () => {
    onPlatform("ios");
    await askForReminders();
    expect(N.getExactAlarmPermissionsAsync).not.toHaveBeenCalled();
  });
});
