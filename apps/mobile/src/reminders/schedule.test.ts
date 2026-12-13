import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { schedule } from "~/reminders/schedule";
import type { Reminder } from "~/reminders/plan";

jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DATE: "date" },
  AndroidImportance: { DEFAULT: 3 },
  setNotificationChannelAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
}));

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
