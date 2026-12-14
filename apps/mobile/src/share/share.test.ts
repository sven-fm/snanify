import { Platform } from "react-native";
import * as Clipboard from "expo-clipboard";
import Share from "react-native-share";
import { panchangLine, refFor, sharePanchang, sharePatra, shareLine, shareToday } from "~/share/share";
import type { PanchangCardModel } from "~/panchang/card/model";
import { renderCardFile } from "~/panchang/card/render";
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
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn().mockResolvedValue(true) }));
jest.mock("~/patra/draw", () => ({ ...jest.requireActual("~/patra/draw"), drawEntryImage: jest.fn() }));
jest.mock("~/track/track", () => ({ track: jest.fn() }));
jest.mock("~/panchang/card/render", () => ({ renderCardFile: jest.fn() }));
jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

const share = Share as unknown as { shareSingle: jest.Mock; open: jest.Mock; isPackageInstalled: jest.Mock };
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

/** The copy Android hands on: react-native-share's FileProvider shares the cache folder only. */
const SENT = "file:///cache/share/2026-10-29.png";

const shared = () => usePatras.getState().entries[0].shared;

beforeEach(() => {
  jest.clearAllMocks();
  files.clear();
  files.add(`${DOCS}patras/2026-10-29.png`);
  usePatras.setState({ entries: [{ ...ENTRY }] });
  // The routes below are Android's, where WhatsApp takes the picture and the line together; the iPhone's has its own block.
  Platform.OS = "android";
  share.isPackageInstalled.mockResolvedValue({ isInstalled: true });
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

  it("names the day and counts the morning from the second", () => {
    const line = shareLine("Ganga", "en", "ab12cd34", { day: "Ekadashi", morning: 7 });
    expect(line).toBe(
      "I sat with the Ganga from home this morning, on Ekadashi, and made my sankalp. My 7th morning. Sit with your own river tomorrow. The app is free: https://www.snanify.com/a?r=ab12cd34",
    );
    expect(shareLine("Ganga", "en", "ab12cd34", { day: "Ekadashi", morning: 1 })).not.toContain("1st");
    expect(shareLine("गंगा", "hi", "ab12cd34", { day: "एकादशी", morning: 7 })).toContain("यह मेरी सातवीं सुबह है।");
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
      expect.objectContaining({ social: "whatsapp", url: SENT, message: "the line", type: "image/png" }),
    );
    expect(share.open).not.toHaveBeenCalled();
    expect(shared()).toBe(true);
    // The target opened: that is all either platform reports.
    expect(track).toHaveBeenCalledWith("share_opened", { water: "ganga-haridwar", morning: 1 });
  });

  it("opens the system sheet with the same payload when WhatsApp is absent", async () => {
    share.isPackageInstalled.mockResolvedValue({ isInstalled: false });
    share.open.mockResolvedValue({ success: true, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("opened");
    expect(share.shareSingle).not.toHaveBeenCalled();
    expect(share.open).toHaveBeenCalledWith(expect.objectContaining({ url: SENT, message: "the line", type: "image/png" }));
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

describe("sharePatra on the iPhone", () => {
  beforeEach(() => {
    Platform.OS = "ios";
  });

  it("opens the system sheet with the picture for every app and the line for every app but WhatsApp, and copies the line", async () => {
    share.open.mockResolvedValue({ success: true, message: "" });
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("opened");
    expect(share.shareSingle).not.toHaveBeenCalled();
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith("the line");
    const [picture, words] = share.open.mock.calls[0][0].activityItemSources;
    expect(picture.item.default).toEqual({ type: "url", content: KEPT });
    expect(words.item.default).toEqual({ type: "text", content: "the line" });
    expect(words.item["net.whatsapp.WhatsApp.ShareExtension"]).toBeNull();
    expect(shared()).toBe(true);
  });

  it("shares the line alone when the entry has no image", async () => {
    share.open.mockResolvedValue({ success: true, message: "" });
    await sharePatra({ ...ENTRY, imageUri: null }, "the line");
    expect(share.open).toHaveBeenCalledWith(expect.objectContaining({ message: "the line" }));
  });

  it("is dismissed when the sheet is closed", async () => {
    share.open.mockRejectedValue(new Error("User did not share"));
    await expect(sharePatra(ENTRY, "the line")).resolves.toBe("dismissed");
    expect(shared()).toBe(false);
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
    expect(share.shareSingle.mock.calls[0][0].url).toBe(SENT);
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
    expect(share.shareSingle.mock.calls[0][0].url).toBe(SENT);
  });

  it("does not draw again when the sheet is kept", async () => {
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await shareToday(ENTRY, "Ganga", "en", "ab12cd34");
    expect(draw).not.toHaveBeenCalled();
  });
});

const CARD: PanchangCardModel = {
  lang: "en",
  day: "2026-12-13",
  what: "Today's panchang",
  date: "Sunday, 13 December 2026",
  city: "Toronto",
  tithi: "Shukla Ekadashi",
  tithiSub: null,
  moon: { illumination: 0.8, waxing: true },
  occasion: null,
  rows: [],
  river: null,
  note: "",
  seed: "0000abcd",
  site: "snanify.com",
};
const CARD_HI: PanchangCardModel = { ...CARD, lang: "hi", what: "आज का पंचांग", city: "टोरंटो", tithi: "शुक्ल एकादशी" };
const drawCard = renderCardFile as jest.MockedFunction<typeof renderCardFile>;

describe("the panchang's line", () => {
  it("names the day, the city and the tithi, then the English link", () => {
    expect(panchangLine(CARD, "ab12cd34")).toBe(
      "Today's panchang for Toronto: Shukla Ekadashi. See your own city's panchang each morning, free: https://www.snanify.com/a?r=ab12cd34",
    );
    expect(panchangLine({ ...CARD, what: "Monday's panchang" }, "ab12cd34")).toMatch(/^Monday's panchang for Toronto: /);
  });

  it("reads in Hindi on a Hindi phone, with the link under /hi", () => {
    expect(panchangLine(CARD_HI, "ab12cd34")).toBe(
      "टोरंटो के लिए आज का पंचांग: शुक्ल एकादशी। अपने शहर का पंचांग हर सुबह निःशुल्क देखिए: https://www.snanify.com/hi/a?r=ab12cd34",
    );
  });

  it("carries the day's occasion after the tithi, and reads whole without a city", () => {
    expect(panchangLine({ ...CARD, occasion: "Kartik Purnima" }, "ab12cd34")).toContain("Toronto: Shukla Ekadashi, Kartik Purnima. ");
    expect(panchangLine({ ...CARD, city: null }, "ab12cd34")).toMatch(/^Today's panchang: Shukla Ekadashi\. /);
    expect(panchangLine({ ...CARD_HI, city: null }, "ab12cd34")).toMatch(/^आज का पंचांग: शुक्ल एकादशी। /);
  });

  it("carries no em dash and no middle dot", () => {
    for (const card of [CARD, CARD_HI]) expect(panchangLine(card, "ab12cd34")).not.toMatch(/[—·]/);
  });
});

describe("sharePanchang", () => {
  it("draws the card and sends it with the line to WhatsApp, recording nothing", async () => {
    drawCard.mockResolvedValue("file:///cache/panchang/2026-12-13-en.png");
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await expect(sharePanchang(CARD, "ab12cd34-0000")).resolves.toBe("opened");
    expect(drawCard).toHaveBeenCalledWith(CARD);
    expect(share.shareSingle).toHaveBeenCalledWith(
      expect.objectContaining({ social: "whatsapp", url: "file:///cache/panchang/2026-12-13-en.png", type: "image/png" }),
    );
    expect(share.shareSingle.mock.calls[0][0].message).toContain("r=ab12cd34");
    expect(track).not.toHaveBeenCalled();
    // The Patra's shelf is the Patra's: a panchang share marks nothing there.
    expect(shared()).toBe(false);
  });

  it("opens the system sheet when WhatsApp is absent", async () => {
    share.isPackageInstalled.mockResolvedValue({ isInstalled: false });
    drawCard.mockResolvedValue("file:///cache/panchang/2026-12-13-en.png");
    share.open.mockResolvedValue({ success: true, message: "" });
    await expect(sharePanchang(CARD, "ab12cd34")).resolves.toBe("opened");
    expect(share.open).toHaveBeenCalledWith(expect.objectContaining({ url: "file:///cache/panchang/2026-12-13-en.png" }));
  });

  it("sends the line alone when the card cannot be drawn, so the press is never dead", async () => {
    drawCard.mockRejectedValue(new Error("no surface"));
    share.shareSingle.mockResolvedValue({ success: true, message: "" });
    await expect(sharePanchang(CARD, "ab12cd34")).resolves.toBe("opened");
    expect(share.shareSingle.mock.calls[0][0].url).toBeUndefined();
    expect(share.shareSingle.mock.calls[0][0].message).toMatch(/^Today's panchang for Toronto/);
  });

  it("is dismissed when the sheet is closed", async () => {
    drawCard.mockResolvedValue("file:///cache/panchang/2026-12-13-en.png");
    share.shareSingle.mockRejectedValue(new Error("User did not share"));
    await expect(sharePanchang(CARD, "ab12cd34")).resolves.toBe("dismissed");
  });
});
