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
  it("shows a fix near a listed city in the field, named in the language spoken now", async () => {
    await render(<PlaceScreen />);
    await flush();
    expect(screen.getByLabelText("Your city").props.value).toMatch(/^Toronto, /);
    expect(screen.getByText("From your location")).toBeTruthy();
    // The field is the choice: no list under it.
    expect(screen.queryByRole("button", { name: /^Toronto, / })).toBeNull();
  });

  it("fills the field and closes the list when a city is picked", async () => {
    useProfile.setState({ ...EMPTY_PROFILE });
    await render(<PlaceScreen />);
    await flush();
    await fireEvent.changeText(screen.getByLabelText("Your city"), "Toron");
    await fireEvent.press(screen.getByRole("button", { name: /^Toronto, / }));
    expect(useProfile.getState().place).toMatchObject({ source: "city", citySlug: "toronto" });
    expect(screen.getByLabelText("Your city").props.value).toMatch(/^Toronto, /);
    expect(screen.queryByRole("button", { name: /^Toronto, / })).toBeNull();
  });

  it("keeps a fix's own coordinates when its city is picked again, and clears the place on new typing", async () => {
    await render(<PlaceScreen />);
    await flush();
    await fireEvent.changeText(screen.getByLabelText("Your city"), "Toronto");
    expect(useProfile.getState().place).toBeNull();
    await act(async () => useProfile.setState({ place: placeFromGps(43.7012, -79.4163, "hi") }));
    await fireEvent.press(screen.getByRole("button", { name: /^Toronto, / }));
    expect(useProfile.getState().place).toMatchObject({ source: "gps", lat: 43.7, lon: -79.42 });
  });
});
