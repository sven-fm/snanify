import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { drawInTurn } from "~/patra/draw";
import PatrasScreen from "~/patras/PatrasScreen";
import { DOCS, files } from "~/test/files";
import { shareToday } from "~/share/share";
import { usePatras, type PatraEntry } from "~/store/patras";
import { useSettings } from "~/store/settings";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
// The card shows while accounts are on and nobody is signed in; this build has no Clerk key.
jest.mock("~/account/actions", () => ({
  useAccountActions: () => ({
    available: true,
    signedIn: false,
    busy: false,
    failed: false,
    appleShown: true,
    apple: jest.fn(),
    google: jest.fn(),
    email: { stage: "closed", address: "", open: jest.fn(), close: jest.fn(), send: jest.fn() },
  }),
}));
jest.mock("~/patra/draw", () => ({ ...jest.requireActual("~/patra/draw"), drawInTurn: jest.fn(() => new Promise(() => {})) }));
jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());
jest.mock("~/share/share", () => ({ shareToday: jest.fn(() => Promise.resolve("opened")) }));

const reading = { kind: "normal" } as unknown as PatraEntry["reading"];
const entry = (day: string, shared: boolean, occasion: PatraEntry["occasion"] = null): PatraEntry => ({
  day,
  water: "ganga-haridwar",
  madeAt: `${day}T05:00:00.000Z`,
  timeZone: "UTC",
  morningNo: 1,
  tithi: { en: "Shukla Saptami", hi: "शुक्ल सप्तमी" },
  occasion,
  reading,
  imageUri: null,
  shared,
  sankalp: "Peace for my home.",
});

beforeEach(() => {
  (drawInTurn as jest.Mock).mockClear();
  files.clear();
  useSettings.setState({ lang: "en" });
  usePatras.setState({ entries: [entry("2026-10-27", true), entry("2026-10-28", false, { en: "Chhath", hi: "छठ" })] });
});

describe("the Patras tab", () => {
  it("draws this month and adds the mornings in a row from two", async () => {
    const { localDay } = jest.requireActual<typeof import("~/store/day")>("~/store/day");
    const { phoneZone } = jest.requireActual<typeof import("~/sitting/useSitting")>("~/sitting/useSitting");
    const { addDays } = jest.requireActual<typeof import("~/patras/chain")>("~/patras/chain");
    const today = localDay(new Date(), phoneZone());
    usePatras.setState({ entries: [entry(addDays(today, -1), false), entry(today, false)] });
    await render(<PatrasScreen />);
    expect(screen.getByText("in a row")).toBeTruthy();
    const inMonth = [today, addDays(today, -1)].filter((d) => d.slice(0, 7) === today.slice(0, 7)).length;
    expect(screen.getAllByTestId("month-done")).toHaveLength(inMonth);
  });

  it("keeps three counts while the run is under two", async () => {
    await render(<PatrasScreen />);
    expect(screen.queryByText("in a row")).toBeNull();
  });

  it("shows the count strip, a month, and each row's share state", async () => {
    await render(<PatrasScreen />);
    expect(screen.getByText("October 2026")).toBeTruthy();
    expect(screen.getByText("Wed 28, Ganga")).toBeTruthy();
    expect(screen.getByText("Sent ✓")).toBeTruthy();
    expect(screen.getByText("Ready to send")).toBeTruthy();
    expect(screen.getByText("Chhath")).toBeTruthy();
    expect(screen.getByText("Keep your 2 mornings safe.")).toBeTruthy();
  });

  it("sends an unsent sheet from its row and opens a sheet from the row body", async () => {
    await render(<PatrasScreen />);
    await fireEvent.press(screen.getByLabelText("Send, Wed 28, Ganga"));
    expect(shareToday).toHaveBeenCalledWith(expect.objectContaining({ day: "2026-10-28" }), "Ganga", "en", expect.anything());
    await fireEvent.press(screen.getByLabelText("Tue 27, Ganga"));
    expect(router.push).toHaveBeenCalledWith("/patra/2026-10-27");
  });

  it("shows each row's thumbnail, never the full sheet, and draws a row whose thumbnail is missing", async () => {
    usePatras.setState({
      entries: [
        { ...entry("2026-10-27", true), imageUri: "patras/2026-10-27.png" },
        { ...entry("2026-10-28", false), imageUri: "patras/2026-10-28.png" },
      ],
    });
    files.add(`${DOCS}patras/2026-10-27.png`);
    files.add(`${DOCS}patras/2026-10-27.thumb.png`);
    files.add(`${DOCS}patras/2026-10-28.png`);
    await render(<PatrasScreen />);
    expect(screen.getByTestId("thumb-2026-10-27").props.source).toEqual({ uri: `${DOCS}patras/2026-10-27.thumb.png` });
    // The 28th has its sheet but no thumbnail yet: it draws, one row at a time.
    expect(screen.queryByTestId("thumb-2026-10-28")).toBeNull();
    expect(drawInTurn).toHaveBeenCalledTimes(1);
    expect(drawInTurn).toHaveBeenCalledWith(expect.objectContaining({ day: "2026-10-28" }));
  });

  it("puts the months in sections, newest first", async () => {
    usePatras.setState({ entries: [entry("2026-09-30", true), entry("2026-10-28", false)] });
    await render(<PatrasScreen />);
    const months = screen.getAllByText(/^(October|September) 2026$/).map((n) => n.props.children);
    expect(months).toEqual(["October 2026", "September 2026"]);
    expect(screen.getByText("Wed 30, Ganga")).toBeTruthy();
  });

  it("shows the empty line and no save card before the first morning", async () => {
    usePatras.setState({ entries: [] });
    await render(<PatrasScreen />);
    expect(screen.getByText(/first Sankalp Patra/)).toBeTruthy();
    expect(screen.queryByText(/safe\./)).toBeNull();
  });
});
