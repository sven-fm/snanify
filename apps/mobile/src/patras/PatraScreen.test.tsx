import { render, screen } from "@testing-library/react-native";
import { drawEntryImage } from "~/patra/draw";
import PatraScreen from "~/patras/PatraScreen";
import { DOCS, files } from "~/test/files";
import { usePatras, type PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

let mockDay = "2026-10-28";
jest.mock("expo-router", () => ({ router: { back: jest.fn() }, useLocalSearchParams: () => ({ day: mockDay }) }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock("~/patra/draw", () => ({ ...jest.requireActual("~/patra/draw"), drawEntryImage: jest.fn(() => new Promise(() => {})) }));
jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

const entry: PatraEntry = {
  day: "2026-10-28",
  water: "ganga-haridwar",
  madeAt: "2026-10-28T05:00:00.000Z",
  timeZone: "UTC",
  morningNo: 1,
  tithi: { en: "Shukla Saptami", hi: "शुक्ल सप्तमी" },
  occasion: null,
  reading: { kind: "normal" } as unknown as PatraEntry["reading"],
  imageUri: "patras/2026-10-28.png",
  shared: false,
  sankalp: "Peace for my home that morning.",
};

beforeEach(() => {
  (drawEntryImage as jest.Mock).mockClear();
  files.clear();
  files.add(`${DOCS}patras/2026-10-28.png`);
  mockDay = "2026-10-28";
  useSettings.setState({ lang: "en" });
  // The profile has moved on since: the sheet keeps the words it was made with.
  useProfile.setState({ ...EMPTY_PROFILE, sankalp: "Words written later." });
  usePatras.setState({ entries: [entry] });
});

describe("a kept sheet", () => {
  it("shows the sankalp made that morning, not the profile's today", async () => {
    await render(<PatraScreen />);
    expect(screen.getByText("Peace for my home that morning.")).toBeTruthy();
    expect(screen.queryByText("Words written later.")).toBeNull();
    expect(screen.getByText("Wed 28, Ganga")).toBeTruthy();
    expect(screen.getByLabelText("Share now")).toBeTruthy();
  });

  it("shows the kept file, resolved in today's documents folder, without drawing", async () => {
    await render(<PatraScreen />);
    expect(drawEntryImage).not.toHaveBeenCalled();
    expect(screen.getByTestId("patra-sheet").props.source).toEqual({ uri: `${DOCS}patras/2026-10-28.png` });
  });

  it("draws the sheet again when its file has gone", async () => {
    files.clear();
    await render(<PatraScreen />);
    expect(drawEntryImage).toHaveBeenCalledWith(expect.objectContaining({ day: "2026-10-28" }));
    expect(screen.getByText("Making your Sankalp Patra")).toBeTruthy();
  });

  it("points to the shelf when the day is one this phone has not kept", async () => {
    mockDay = "2026-01-01";
    await render(<PatraScreen />);
    expect(screen.getByText("Go back to Your Patras to see every morning kept on this phone.")).toBeTruthy();
    expect(screen.queryByLabelText("Share now")).toBeNull();
  });

  it("renders in Hindi", async () => {
    useSettings.setState({ lang: "hi" });
    await render(<PatraScreen />);
    expect(screen.getByText("बुध 28, गंगा")).toBeTruthy();
    expect(screen.getByText("आपका संकल्प")).toBeTruthy();
    expect(screen.getByText("Peace for my home that morning.")).toBeTruthy();
  });
});
