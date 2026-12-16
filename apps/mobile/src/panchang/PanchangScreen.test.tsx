import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import Screen from "~/panchang/PanchangScreen";
import { TodayCard } from "~/panchang/TodayCard";
import { sharePanchang } from "~/share/share";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock("~/sitting/useSitting", () => ({ phoneZone: () => "America/Toronto" }));
jest.mock("~/share/share", () => ({ sharePanchang: jest.fn() }));
jest.mock("~/rivers/useRivers", () => ({ useRivers: () => ({ feed: null, cached: null, refresh: jest.fn() }) }));

const send = sharePanchang as jest.MockedFunction<typeof sharePanchang>;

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
    expect(screen.getByText("For Toronto. All times are your local time.")).toBeTruthy();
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

describe("the Panchang screen's share press", () => {
  it("sends today's panchang, then names another day it sends", async () => {
    send.mockResolvedValue("opened");
    await render(<Screen />);
    await flush();
    await fireEvent.press(screen.getByLabelText("Send today's panchang"));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
    const [model] = send.mock.calls[0];
    expect(model).toMatchObject({ day: "2026-11-20", what: "Today's panchang", city: "Toronto", occasion: "Kartik Snan", lang: "en" });

    await fireEvent.press(screen.getByLabelText("Tuesday, 24 November"));
    await flush();
    await fireEvent.press(screen.getByLabelText("Send Tuesday's panchang"));
    await flush();
    expect(send.mock.calls[1][0]).toMatchObject({ day: "2026-11-24", what: "Tuesday's panchang", tithi: "Shukla Purnima", occasion: "Kartik Purnima", river: null });
  });

  it("shows it is working while the image is drawn, and fires once however often it is pressed", async () => {
    let finish: (v: "opened") => void = () => {};
    send.mockImplementation(() => new Promise((done) => (finish = done)));
    await render(<Screen />);
    await flush();
    const press = screen.getByLabelText("Send today's panchang");
    await fireEvent.press(press);
    await fireEvent.press(press);
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Making the image")).toBeTruthy();
    await act(async () => finish("opened"));
    await flush();
    expect(screen.getByLabelText("Send today's panchang")).toBeTruthy();
  });

  it("speaks Hindi in the Hindi edition", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<Screen />);
    await flush();
    expect(screen.getByLabelText("आज का पंचांग भेजिए")).toBeTruthy();
  });
});

describe("the Snan tab's panchang card", () => {
  it("names the tithi and opens the Panchang screen", async () => {
    await render(<TodayCard place={TORONTO} timeZone="America/Toronto" now={new Date()} />);
    await flush();
    const card = screen.getByRole("button");
    expect(card.props.accessibilityLabel).toMatch(/^Today's panchang: (Shukla|Krishna) \w+, .+, Sunrise \d{1,2}:\d\d [AP]M, Brahma muhurat \d{1,2}:\d\d [AP]M$/);
    await fireEvent.press(card);
    expect(router.push).toHaveBeenCalledWith("/panchang");
  });
});
