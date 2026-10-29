import { Linking } from "react-native";
import Share from "react-native-share";
import { refFor, sharePatra, shareLine, shareToday } from "~/share/share";
import { usePatras, type PatraEntry } from "~/store/patras";
import { drawEntryImage } from "~/patra/draw";
import { DOCS, files } from "~/test/files";
import { track } from "~/track/track";

jest.mock("react-native-share", () => ({
  __esModule: true,
  default: {
    Social: { WHATSAPP: "whatsapp" },
    shareSingle: jest.fn(),
    open: jest.fn(),
    isPackageInstalled: jest.fn(),
  },
}));
jest.mock("~/patra/draw", () => ({ ...jest.requireActual("~/patra/draw"), drawEntryImage: jest.fn() }));
jest.mock("~/track/track", () => ({ track: jest.fn() }));
jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

const share = Share as unknown as { shareSingle: jest.Mock; open: jest.Mock };
const draw = drawEntryImage as jest.MockedFunction<typeof drawEntryImage>;

const ENTRY: PatraEntry = {
  day: "2026-10-29",
  water: "ganga-haridwar",
  madeAt: "2026-10-29T01:00:00.000Z",
  timeZone: "Asia/Kolkata",
  morningNo: 1,
  tithi: { en: "Dwitiya", hi: "द्वितीया" },
  occasion: null,
  reading: { kind: "normal", cumecs: 1000, forDate: "2026-10-29" } as PatraEntry["reading"],
  imageUri: "patras/2026-10-29.png",
  shared: false,
  sankalp: "",
};

/** Where the entry's kept name resolves in this test's documents folder. */
const KEPT = `${DOCS}patras/2026-10-29.png`;

const shared = () => usePatras.getState().entries[0].shared;

beforeEach(() => {
  jest.clearAllMocks();
  files.clear();
  files.add(`${DOCS}patras/2026-10-29.png`);
  usePatras.setState({ entries: [{ ...ENTRY }] });
  jest.spyOn(Linking, "canOpenURL").mockResolvedValue(true);
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

describe("the line", () => {
  it("ends with the English link and carries the river", () => {
    const line = shareLine("Ganga", "en", "ab12cd34");
    expect(line.endsWith("https://www.snanify.com/a?r=ab12cd34")).toBe(true);
    expect(line).toContain("Ganga");
  });

  it("ends with the Hindi link under /hi", () => {
    const line = shareLine("गंगा", "hi", "ab12cd34");
    expect(line.endsWith("https://www.snanify.com/hi/a?r=ab12cd34")).toBe(true);
    expect(line).toContain("गंगा");
  });

  it("carries no em dash and no middle dot", () => {
    for (const lang of ["en", "hi"] as const) expect(shareLine("Ganga", lang, "ab12cd34")).not.toMatch(/[—·]/);
  });

  it("takes the first eight hex characters of the device id", () => {
    expect(refFor("0f3a9c21-4b7e-4d10-8a55-123456789abc")).toBe("0f3a9c21");
    expect(refFor("")).toBe("");
  });
});

describe("sharePatra", () => {
  it("sends the image and the line to WhatsApp when it is installed, and marks the day shared", async () => {
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("opened");
    expect(share.shareSingle).toHaveBeenCalledWith(
      expect.objectContaining({ social: "whatsapp", url: KEPT, message: "the line", type: "image/png" }),
    );
    expect(share.open).not.toHaveBeenCalled();
    expect(shared()).toBe(true);
    // The target opened: that is all either platform reports.
    expect(track).toHaveBeenCalledWith("share_opened", { water: "ganga-haridwar", morning: 1 });
  });

  it("opens the system sheet with the same payload when WhatsApp is absent", async () => {
    (Linking.canOpenURL as jest.Mock).mockResolvedValue(false);
    share.open.mockResolvedValue({ success: true, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("opened");
    expect(share.shareSingle).not.toHaveBeenCalled();
    expect(share.open).toHaveBeenCalledWith(expect.objectContaining({ url: KEPT, message: "the line", type: "image/png" }));
    expect(shared()).toBe(true);
  });

  it("falls back to the system sheet when WhatsApp fails to open", async () => {
    share.shareSingle.mockRejectedValue(new Error("Could not open WhatsApp"));
    share.open.mockResolvedValue({ success: true, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("opened");
    expect(shared()).toBe(true);
  });

  it("is dismissed, and leaves shared false, when the sheet is closed", async () => {
    share.shareSingle.mockResolvedValue({ success: false, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("dismissed");
    expect(shared()).toBe(false);
    expect(track).not.toHaveBeenCalledWith("share_opened", expect.anything());
  });

  it("is dismissed on a rejection that is the user's cancel", async () => {
    share.shareSingle.mockRejectedValue(new Error("User did not share"));
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("dismissed");
    expect(share.open).not.toHaveBeenCalled();
    expect(shared()).toBe(false);
  });

  it("shares the line alone when the entry has no image", async () => {
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await sharePatra({ ...ENTRY, imageUri: null }, "the line");
    const sent = share.shareSingle.mock.calls[0][0];
    expect(sent.message).toBe("the line");
    expect(sent.url).toBeUndefined();
  });
});

describe("shareToday", () => {
  it("draws the sheet when it is not kept yet, then shares it", async () => {
    usePatras.setState({ entries: [{ ...ENTRY, imageUri: null }] });
    draw.mockImplementation(async (e) => {
      files.add(KEPT);
      usePatras.getState().setImage(e.day, "patras/2026-10-29.png");
      return "patras/2026-10-29.png";
    });
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await expect(shareToday({ ...ENTRY, imageUri: null }, "Ganga", "en", "ab12cd34-0000")).resolves.toBe("opened");
    expect(share.shareSingle.mock.calls[0][0].url).toBe(KEPT);
    expect(share.shareSingle.mock.calls[0][0].message).toContain("r=ab12cd34");
  });

  it("shares the line alone when the draw fails, so the press is never dead", async () => {
    usePatras.setState({ entries: [{ ...ENTRY, imageUri: null }] });
    draw.mockRejectedValue(new Error("no surface"));
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await expect(shareToday({ ...ENTRY, imageUri: null }, "Ganga", "en", "ab12cd34")).resolves.toBe("opened");
    expect(share.shareSingle.mock.calls[0][0].url).toBeUndefined();
  });

  it("draws again when the kept file has gone, and shares the new one", async () => {
    files.clear();
    draw.mockImplementation(async (e) => {
      files.add(KEPT);
      usePatras.getState().setImage(e.day, "patras/2026-10-29.png");
      return "patras/2026-10-29.png";
    });
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await shareToday(ENTRY, "Ganga", "en", "ab12cd34");
    expect(draw).toHaveBeenCalledTimes(1);
    expect(share.shareSingle.mock.calls[0][0].url).toBe(KEPT);
  });

  it("does not draw again when the sheet is kept", async () => {
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await shareToday(ENTRY, "Ganga", "en", "ab12cd34");
    expect(draw).not.toHaveBeenCalled();
  });
});
