import { act, fireEvent, render, screen } from "@testing-library/react-native";
import SnanScreen from "../../app/(tabs)/index";
import { usePatras } from "~/store/patras";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => {},
  useIsFocused: () => false,
}));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
// A short screen with no occasion ahead: the last drop has nothing to hide.
jest.mock("~/reminders/next", () => ({ ...jest.requireActual("~/reminders/next"), useNextOccasion: () => null }));

const TORONTO = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const };
const layout = (id: string, height: number) =>
  act(() => fireEvent(screen.getByTestId(id), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 360, height } } }));
const foot = () => screen.getByTestId("snan-foot").props.style.height as number;

beforeEach(() => {
  useProfile.setState({ ...EMPTY_PROFILE, place: TORONTO, water: "ganga-haridwar" });
  useSettings.setState({ lang: "en" });
  usePatras.setState({ entries: [] });
});

describe("the Snan tab on a short screen", () => {
  it("keeps the river at its shortest when the last drop hides nothing", async () => {
    await render(<SnanScreen />);
    await layout("snan-screen", 640);
    // Each measure is still too tall. The week and then the panchang step aside,
    // each a new height and so a new layout; the last drop hides nothing, and a
    // phone sends no layout for a height that did not change.
    for (const tall of [600, 560, 540]) await layout("snan-column", tall);
    expect(foot()).toBe(76);
  });

  it("goes on dropping when a drop hides a block that was never drawn", async () => {
    jest.useFakeTimers();
    try {
      await render(<SnanScreen />);
      await layout("snan-screen", 640);
      // One measure, then no layout at all: nothing the drops hide changes the height.
      await layout("snan-column", 600);
      for (let i = 0; i < 3; i++) await act(() => jest.advanceTimersByTime(300));
      expect(foot()).toBe(76);
    } finally {
      jest.useRealTimers();
    }
  });

  it("gives the river the room a tall screen leaves", async () => {
    await render(<SnanScreen />);
    await layout("snan-screen", 1200);
    await layout("snan-column", 500);
    expect(foot()).toBe(150);
  });
});
