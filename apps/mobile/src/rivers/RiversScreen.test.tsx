import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import type { AppRivers } from "@/lib/app-rivers";
import { getGhat, RIVERS } from "@/shared/app";
import RiverScreen from "~/rivers/RiverScreen";
import RiversScreen from "~/rivers/RiversScreen";
import { useRiversCache } from "~/rivers/store";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

let mockSlug = "godavari-nashik";
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  useIsFocused: () => true,
  useLocalSearchParams: () => ({ slug: mockSlug }),
}));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const TORONTO = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const };
const NOW = "2026-10-29T01:00:00.000Z";

const series = (end: number) =>
  Array.from({ length: 11 }, (_, i) => ({ date: `2026-10-${String(19 + i).padStart(2, "0")}`, cumecs: end - (10 - i) * 3 }));

/** A feed with every water modelled, Ganga full, the rest as given. */
function feed(): AppRivers {
  return {
    generatedAt: NOW,
    waters: RIVERS.map((g, i) => ({
      slug: g.slug as never,
      reading: {
        kind: "modelled" as const,
        cumecs: 797 - i * 100,
        modelledFor: "2026-10-29",
        stale: false,
        percentile: i === 0 ? 86 : 14 + i * 10,
        band: i === 0 ? ("full" as const) : ("low" as const),
        series: series(797 - i * 100),
      },
      sunrise: "2026-10-29T06:31",
      windows: [],
    })),
  };
}

const flush = () => act(async () => void (await jest.advanceTimersByTimeAsync(50)));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(NOW), doNotFake: ["nextTick", "queueMicrotask"] });
  useProfile.setState({ ...EMPTY_PROFILE, place: TORONTO, water: "ganga-haridwar" });
  useSettings.setState({ lang: "en" });
  const f = feed();
  useRiversCache.setState({ feed: f, fetchedAt: Date.now(), live: f, triedAt: Date.now() });
  mockSlug = "godavari-nashik";
});
afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

describe("the Rivers tab", () => {
  it("leads with the person's river as the block, then the other five in the site's order", async () => {
    await render(<RiversScreen />);
    await flush();
    expect(screen.getByText("Six rivers")).toBeTruthy();
    expect(screen.getByText("How high each river is today, for this time of year")).toBeTruthy();
    expect(screen.getByText("Your river")).toBeTruthy();
    expect(screen.getByText("High today")).toBeTruthy();

    // The block first, then the other five rows in RIVERS order.
    const labels = screen.getAllByRole("button").map((b) => String(b.props.accessibilityLabel));
    expect(labels).toHaveLength(6);
    expect(labels[0]).toBe("Ganga, High today");
    RIVERS.slice(1).forEach((g, i) => expect(labels[i + 1].startsWith(`${g.river.en}, `)).toBe(true));
    expect(screen.getAllByTestId("gauge-dot")).toHaveLength(6);
  });

  it("opens a river from its row and from the block", async () => {
    await render(<RiversScreen />);
    await flush();
    await fireEvent.press(screen.getByRole("button", { name: /^Godavari, / }));
    expect(router.push).toHaveBeenLastCalledWith("/river/godavari-nashik");
    await fireEvent.press(screen.getByRole("button", { name: /^Ganga, / }));
    expect(router.push).toHaveBeenLastCalledWith("/river/ganga-haridwar");
  });

  it("shows a usual-flow reading as the week's usual flow, with no dot", async () => {
    const f = feed();
    f.waters[3] = { ...f.waters[3], reading: { kind: "normal", cumecs: 48, forDate: "2026-10-29" } };
    useRiversCache.setState({ feed: f, live: f });
    await render(<RiversScreen />);
    await flush();
    expect(screen.getByRole("button", { name: "Godavari, Usual for the season" })).toBeTruthy();
    // Five modelled dots; the usual-flow row draws none.
    expect(screen.getAllByTestId("gauge-dot")).toHaveLength(5);
  });

  it("with nothing but the seasonal fallback, claims no day and draws no dot", async () => {
    useRiversCache.setState({ feed: null, live: null });
    await render(<RiversScreen />);
    await flush();
    expect(screen.getByText("The last figures kept on this phone")).toBeTruthy();
    expect(screen.queryByText("How high each river is today, for this time of year")).toBeNull();
    expect(screen.queryByTestId("gauge-dot")).toBeNull();
    expect(screen.queryByTestId("live-mark")).toBeNull();
    expect(screen.getAllByText("Usual for the season").length).toBeGreaterThan(0);
  });

  it("speaks Hindi", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<RiversScreen />);
    await flush();
    expect(screen.getByText("आपकी नदी")).toBeTruthy();
    expect(screen.getByText("आज हर नदी में कितना पानी है, साल के इस समय के हिसाब से")).toBeTruthy();
    expect(screen.getByText(/^मॉडल किया हुआ नदी-प्रवाह: Copernicus .*GloFAS.*Open-Meteo.*CC BY 4\.0\.$/)).toBeTruthy();
  });

  it("names the data's source at its foot", async () => {
    await render(<RiversScreen />);
    await flush();
    expect(screen.getByText("Modelled river discharge: Copernicus Emergency Management Service, GloFAS flood model, served by Open-Meteo, CC BY 4.0.")).toBeTruthy();
  });
});

describe("a river's screen", () => {
  it("shows the state, the line's dates, sunrise, the figure and its rank", async () => {
    await render(<RiverScreen />);
    await flush();
    expect(screen.getByText("‹ Six rivers")).toBeTruthy();
    expect(screen.getByText("Low today")).toBeTruthy();
    expect(screen.getByText("This time of year, since 1997")).toBeTruthy();
    expect(screen.getByText("19 Oct")).toBeTruthy();
    expect(screen.getByText("29 Oct")).toBeTruthy();
    expect(screen.getByText("6:31 AM IST")).toBeTruthy();
    expect(screen.getByText("Flow today")).toBeTruthy();
    expect(screen.getByText("497 m³/s")).toBeTruthy();
    expect(screen.getByText("Lower than on 56% of days")).toBeTruthy();
    // The line draws once the phone has measured its width.
    await fireEvent(screen.getByText("19 Oct").parent!.parent!, "layout", { nativeEvent: { layout: { width: 300, height: 46 } } });
    expect(screen.getByTestId("spark-today", { hidden: true })).toBeTruthy();
    expect(screen.getByText("The dip at the kund")).toBeTruthy();
    expect(screen.getByText(/^Modelled river discharge: .*GloFAS.*Open-Meteo, CC BY 4\.0\.$/)).toBeTruthy();
  });

  it("sits with this water for today only, leaving the profile alone", async () => {
    await render(<RiverScreen />);
    await flush();
    await fireEvent.press(screen.getByRole("button", { name: "Sit with the Godavari" }));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/sitting", params: { water: "godavari-nashik" } });
    expect(useProfile.getState().water).toBe("ganga-haridwar");
  });

  it("goes back", async () => {
    await render(<RiverScreen />);
    await flush();
    await fireEvent.press(screen.getByRole("button", { name: "‹ Six rivers" }));
    expect(router.back).toHaveBeenCalled();
  });

  it("on a usual-flow reading shows the week's usual flow, no line and no rank", async () => {
    const f = feed();
    f.waters[3] = { ...f.waters[3], reading: { kind: "normal", cumecs: 48, forDate: "2026-10-29" } };
    useRiversCache.setState({ feed: f, live: f });
    await render(<RiverScreen />);
    await flush();
    expect(screen.getByText("Usual for the season")).toBeTruthy();
    expect(screen.getByText("Usual flow this week")).toBeTruthy();
    expect(screen.getByText("48 m³/s")).toBeTruthy();
    expect(screen.queryByTestId("spark-today", { hidden: true })).toBeNull();
    expect(screen.queryByTestId("gauge-dot")).toBeNull();
    expect(screen.queryByText("This time of year, since 1997")).toBeNull();
  });

  it("works out sunrise at the ghat when the feed has none for today", async () => {
    const f = feed();
    f.waters[3] = { ...f.waters[3], sunrise: null };
    useRiversCache.setState({ feed: f, live: f });
    await render(<RiverScreen />);
    await flush();
    expect(screen.getByText(/^\d{1,2}:\d\d [AP]M IST$/)).toBeTruthy();
  });

  it("names a water's caution before the press, under the site's label", async () => {
    await render(<RiverScreen />);
    await flush();
    const ghat = getGhat("godavari-nashik")!;
    const tree = JSON.stringify(screen.toJSON());
    expect(screen.getByText("Before you choose this river")).toBeTruthy();
    expect(screen.getByText(ghat.caution!.en)).toBeTruthy();
    expect(tree.indexOf(ghat.caution!.en)).toBeLessThan(tree.indexOf("Sit with the Godavari"));
  });

  it("at Talakaveri says the caution before anything else on the screen", async () => {
    mockSlug = "kaveri-talakaveri";
    await render(<RiverScreen />);
    await flush();
    const caution = getGhat("kaveri-talakaveri")!.caution!.en;
    const tree = JSON.stringify(screen.toJSON());
    const at = tree.indexOf(caution);
    expect(at).toBeGreaterThan(-1);
    // Before the plate, the river's name and the reading.
    expect(at).toBeLessThan(tree.indexOf("Talakaveri, Kodagu"));
    expect(at).toBeLessThan(tree.indexOf("Low today"));
    expect(at).toBeLessThan(tree.indexOf("Sit with the Kaveri"));
  });

  it("shows no caution where a water has none", async () => {
    mockSlug = "ganga-haridwar";
    await render(<RiverScreen />);
    await flush();
    expect(screen.queryByText("Before you choose this river")).toBeNull();
  });

  it("says the rank in plain Hindi", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<RiverScreen />);
    await flush();
    expect(screen.getByText("56% दिनों से कम")).toBeTruthy();
    expect(screen.getByText("यह नदी चुनने से पहले")).toBeTruthy();
  });
});

