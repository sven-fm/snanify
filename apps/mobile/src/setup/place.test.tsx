import { act, fireEvent, render, screen } from "@testing-library/react-native";
import PlaceScreen from "../../app/onboarding/place";
import { placeFromGps } from "~/place/nearest";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useIsFocused: () => true }));
jest.mock("expo-location", () => ({}));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const flush = () => act(async () => void (await Promise.resolve()));

beforeEach(() => {
  useSettings.setState({ lang: "en" });
  // A fix in the city, set up on a Hindi phone.
  useProfile.setState({ ...EMPTY_PROFILE, place: placeFromGps(43.7012, -79.4163, "hi") });
});

describe("the place step", () => {
  it("shows a fix near a listed city as a plain chosen line, named in the language spoken now", async () => {
    await render(<PlaceScreen />);
    await flush();
    expect(screen.getByText("Toronto")).toBeTruthy();
    expect(screen.getByText("From your location")).toBeTruthy();
    // A line, not a press that does nothing.
    expect(screen.queryByRole("button", { name: "Toronto" })).toBeNull();
  });

  it("shows one Toronto row, chosen, when the search lists the city the fix took its name from", async () => {
    await render(<PlaceScreen />);
    await flush();
    await fireEvent.changeText(screen.getByLabelText("Your city"), "Toronto");
    const rows = screen.getAllByText(/^Toronto/);
    expect(rows).toHaveLength(1);
    const row = screen.getByRole("button", { name: /^Toronto, / });
    expect(row.props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.queryByText("From your location")).toBeNull();
    // Pressing the city it already is keeps the fix's own coordinates.
    await fireEvent.press(row);
    expect(useProfile.getState().place).toMatchObject({ source: "gps", lat: 43.7, lon: -79.42 });
  });
});
