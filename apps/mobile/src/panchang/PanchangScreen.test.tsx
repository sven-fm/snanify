import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import Screen from "~/panchang/PanchangScreen";
import { TodayCard } from "~/panchang/TodayCard";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock("~/sitting/useSitting", () => ({ phoneZone: () => "America/Toronto" }));

const TORONTO = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const, citySlug: "toronto" };
const flush = () => act(async () => void (await jest.advanceTimersByTimeAsync(50)));

beforeEach(() => {
  // 09:00 in Toronto on Friday 20 November 2026, inside Kartik Snan; Kartik Purnima falls on the 24th.
  jest.useFakeTimers({ now: new Date("2026-11-20T14:00:00Z"), doNotFake: ["nextTick", "queueMicrotask"] });
  useProfile.setState({ ...EMPTY_PROFILE, place: TORONTO, water: "ganga-haridwar" });
  useSettings.setState({ lang: "en" });
});
afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

describe("the Panchang screen", () => {
  it("opens on today with its rows, then steps to another day", async () => {
    await render(<Screen />);
    await flush();
    expect(screen.getByText("Friday, 20 November")).toBeTruthy();
    expect(screen.getByText("For Toronto. Every time on your clock.")).toBeTruthy();
    for (const label of ["Tithi", "Nakshatra", "Sunrise", "Sunset", "Brahma muhurat", "The moon"]) expect(screen.getByText(label)).toBeTruthy();
    expect(screen.getByText("Kartik Snan")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Tuesday, 24 November"));
    await flush();
    expect(screen.getByText("Tuesday, 24 November")).toBeTruthy();
    expect(screen.getByText("Shukla Purnima")).toBeTruthy();
    expect(screen.getByText("Kartik Purnima")).toBeTruthy();
    expect(screen.getByText("Full moon")).toBeTruthy();
  });

  it("speaks Hindi in the Hindi edition", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<Screen />);
    await flush();
    for (const label of ["तिथि", "नक्षत्र", "सूर्योदय", "सूर्यास्त", "ब्रह्म मुहूर्त"]) expect(screen.getByText(label)).toBeTruthy();
  });
});

describe("the Snan tab's panchang card", () => {
  it("names the tithi and opens the Panchang screen", async () => {
    await render(<TodayCard place={TORONTO} timeZone="America/Toronto" now={new Date()} />);
    await flush();
    const card = screen.getByRole("button");
    expect(card.props.accessibilityLabel).toMatch(/^Today's panchang: (Shukla|Krishna) \w+, .+, Sunrise \d\d:\d\d, Brahma muhurat \d\d:\d\d$/);
    await fireEvent.press(card);
    expect(router.push).toHaveBeenCalledWith("/panchang");
  });
});
