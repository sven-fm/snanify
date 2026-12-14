import { render, screen, within } from "@testing-library/react-native";
import SnanScreen from "../../app/(tabs)/index";
import { addDays } from "~/patras/chain";
import { localDay } from "~/store/day";
import { usePatras, type PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { phoneZone } from "~/sitting/useSitting";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => {},
  useIsFocused: () => false,
}));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const TORONTO = { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" as const };

function entry(over: Partial<PatraEntry>): PatraEntry {
  return {
    day: localDay(new Date(), phoneZone()),
    water: "ganga-haridwar",
    madeAt: new Date().toISOString(),
    timeZone: phoneZone(),
    morningNo: 3,
    tithi: { en: "Krishna Chaturthi", hi: "कृष्ण चतुर्थी" },
    occasion: null,
    reading: { kind: "normal", cumecs: 313, forDate: "2026-10-29" },
    imageUri: null,
    shared: false,
    sankalp: "",
    ...over,
  };
}

beforeEach(() => {
  useProfile.setState({ ...EMPTY_PROFILE, place: TORONTO, water: "ganga-haridwar" });
  useSettings.setState({ lang: "en" });
  usePatras.setState({ entries: [] });
});

describe("the Snan tab", () => {
  it("offers the snan before today's is done", async () => {
    await render(<SnanScreen />);
    expect(screen.getByRole("button", { name: "Begin your snan" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Do another snan" })).toBeNull();
  });

  it("after today's snan says it is done, offers the share and keeps a way to sit again", async () => {
    usePatras.setState({ entries: [entry({})] });
    await render(<SnanScreen />);
    expect(screen.getByText("Your Ganga snan is done.")).toBeTruthy();
    expect(screen.getByText("3rd morning")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Share now" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Do another snan" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Begin your snan" })).toBeNull();
  });

  it("once the sheet went home, offers to share it again", async () => {
    usePatras.setState({ entries: [entry({ shared: true })] });
    await render(<SnanScreen />);
    expect(screen.getByRole("button", { name: "Share again" })).toBeTruthy();
  });

  it("never scrolls: the press stands outside the column, and the next occasion opens the Muhurat tab", async () => {
    await render(<SnanScreen />);
    expect(screen.queryByTestId("snan-scroll")).toBeNull();
    const column = within(screen.getByTestId("snan-column"));
    expect(screen.getByRole("button", { name: "Begin your snan" })).toBeTruthy();
    expect(column.queryByRole("button", { name: "Begin your snan" })).toBeNull();
  });

  it("says what the week's squares are before a run begins", async () => {
    await render(<SnanScreen />);
    expect(screen.getByText("Each snan fills a square. Do your first today.")).toBeTruthy();
  });

  it("after one morning, says so and what today brings", async () => {
    const today = localDay(new Date(), phoneZone());
    usePatras.setState({ entries: [entry({ day: addDays(today, -1), morningNo: 1 })] });
    await render(<SnanScreen />);
    expect(screen.getByText("Snan done yesterday.")).toBeTruthy();
    expect(screen.getByText("Do it today for 2 in a row.")).toBeTruthy();
  });

  it("shows the week, the run and what today makes before today's snan", async () => {
    const today = localDay(new Date(), phoneZone());
    usePatras.setState({ entries: [entry({ day: addDays(today, -2), morningNo: 5 }), entry({ day: addDays(today, -1), morningNo: 6 })] });
    await render(<SnanScreen />);
    expect(screen.getAllByTestId("week-done")).toHaveLength(2);
    expect(screen.getAllByTestId("week-open")).toHaveLength(5);
    expect(screen.getByText("2 mornings in a row.")).toBeTruthy();
    expect(screen.getByText("Do it today for 3.")).toBeTruthy();
  });

  it("once today is done, counts the run and names a count that is near", async () => {
    const today = localDay(new Date(), phoneZone());
    const nine = Array.from({ length: 9 }, (_, i) => entry({ day: addDays(today, -i), morningNo: 9 - i }));
    usePatras.setState({ entries: nine });
    await render(<SnanScreen />);
    expect(screen.getByText("9 mornings in a row.")).toBeTruthy();
    expect(screen.queryByText(/Sit today/)).toBeNull();
    expect(screen.getByText("Do it tomorrow for 10.")).toBeTruthy();
    expect(screen.getByText("Your 11th morning is 2 mornings away.")).toBeTruthy();
  });

  it("says the run in Hindi, and what today brings", async () => {
    useSettings.setState({ lang: "hi" });
    const today = localDay(new Date(), phoneZone());
    const six = Array.from({ length: 6 }, (_, i) => entry({ day: addDays(today, -1 - i), morningNo: 6 - i }));
    usePatras.setState({ entries: six });
    await render(<SnanScreen />);
    expect(screen.getByText("लगातार 6 सुबह।")).toBeTruthy();
    expect(screen.getByText("आज कीजिए, 7 हो जाएँगी।")).toBeTruthy();
  });

  it("a sheet from yesterday leaves today open", async () => {
    usePatras.setState({ entries: [entry({ day: "2020-01-01" })] });
    await render(<SnanScreen />);
    expect(screen.getByRole("button", { name: "Begin your snan" })).toBeTruthy();
  });
});
