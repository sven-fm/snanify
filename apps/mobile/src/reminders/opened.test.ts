const mockNavigate = jest.fn();
jest.mock("expo-router", () => ({ router: { navigate: (...a: unknown[]) => mockNavigate(...a) } }));
jest.mock("expo-notifications", () => ({ useLastNotificationResponse: () => null, DEFAULT_ACTION_IDENTIFIER: "default" }));

import { openFromReminder } from "~/reminders/opened";

describe("openFromReminder", () => {
  it("lands on the Snan tab once per reminder", () => {
    openFromReminder("daily-2026-10-29");
    openFromReminder("daily-2026-10-29");
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/");
    openFromReminder("daily-2026-10-30");
    expect(mockNavigate).toHaveBeenCalledTimes(2);
  });
});
