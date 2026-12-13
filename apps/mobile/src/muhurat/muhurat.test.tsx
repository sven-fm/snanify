import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";
import { zonePlace } from "@/shared/app";
import Screen from "~/muhurat/MuhuratScreen";
import { useReminderSchedule } from "~/reminders/schedule";
import { nextOccasion } from "~/reminders/next";
import { phoneZone } from "~/sitting/useSitting";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { DEFAULT_REMINDERS, useSettings } from "~/store/settings";

jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DATE: "date" },
  AndroidImportance: { DEFAULT: 3 },
  setNotificationChannelAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => "id"),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => {},
}));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const N = Notifications as jest.Mocked<typeof Notifications>;
const TORONTO = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const };

/** The root layout mounts this hook; the screen's change reaches the phone through it. */
function WithSchedule() {
  useReminderSchedule();
  return <Screen />;
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date("2026-10-28T09:00:00Z"), doNotFake: ["nextTick", "queueMicrotask"] });
  useProfile.setState({ ...EMPTY_PROFILE, place: TORONTO, water: "ganga-haridwar" });
  useSettings.setState({ lang: "en", reminders: { ...DEFAULT_REMINDERS, ekadashi: false } });
});
afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

const scheduledIds = () => N.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier ?? "");
const flush = () => act(async () => void (await jest.advanceTimersByTimeAsync(50)));

jest.mock("@react-native-community/datetimepicker", () => ({ __esModule: true, default: () => null }));

describe("the Muhurat tab", () => {
  it("shows the next occasion for the river on the card", async () => {
    const expected = nextOccasion({ water: "ganga-haridwar", place: TORONTO, timeZone: phoneZone(), lang: "en", now: new Date() });
    expect(expected).not.toBeNull();
    await render(<Screen />);
    await flush();
    expect(screen.getByText(expected!.name)).toBeTruthy();
    // The times are the phone's, so the line names the phone's zone, not the chosen city.
    expect(screen.getByText(`We remind you in the morning, and the evening before a day you keep. ${zonePlace(phoneZone())} times, IST beside them.`)).toBeTruthy();
  });

  it("schedules an ekadashi reminder when Ekadashi is switched on", async () => {
    await render(<WithSchedule />);
    await flush();
    N.scheduleNotificationAsync.mockClear();
    expect(scheduledIds().some((id) => id.startsWith("ekadashi-"))).toBe(false);

    await fireEvent.press(screen.getByRole("switch", { name: "Ekadashi" }));
    await flush();
    expect(useSettings.getState().reminders.ekadashi).toBe(true);
    expect(scheduledIds().some((id) => id.startsWith("ekadashi-"))).toBe(true);
  });

  it("names the next Ekadashi and lists the occasions each switch covers", async () => {
    await render(<Screen />);
    await flush();
    expect(screen.getByText(/Twice a month, next .*5 Nov/)).toBeTruthy();
    expect(screen.getByText(/Kartik Purnima/)).toBeTruthy();
  });

  it("keeps the five switches in the settings", async () => {
    await render(<Screen />);
    await flush();
    await fireEvent.press(screen.getByRole("switch", { name: "Every morning" }));
    expect(useSettings.getState().reminders.daily).toBe(false);
  });

  it("reads \"or pick a time\" until a time is set, then \"change the time\"", async () => {
    await render(<Screen />);
    await flush();
    expect(screen.getByText("or pick a time")).toBeTruthy();
    await act(async () => useSettings.getState().setReminders({ dailyAt: { hour: 6, minute: 0 } }));
    await flush();
    expect(screen.getByText("change the time")).toBeTruthy();
    expect(screen.queryByText("or pick a time")).toBeNull();
  });

  it("speaks Hindi when the edition is Hindi", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<Screen />);
    await flush();
    expect(screen.getByRole("switch", { name: "हर सुबह" })).toBeTruthy();
    expect(screen.getByText(`हम सुबह याद दिलाते हैं, और आपके चुने पर्व से एक शाम पहले भी। समय ${zonePlace(phoneZone())} के, साथ में IST।`)).toBeTruthy();
  });
});
