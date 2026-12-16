/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { ImageFormat, Skia, type SkTypefaceFontProvider } from "@shopify/react-native-skia";
import { CARD_H, CARD_MARGIN, CARD_W, cardExtent, layoutCard, RIVER_MIN, type CardOp, type CardText } from "~/panchang/card/layout";
import { panchangCardModel, type PanchangCardModel } from "~/panchang/card/model";
import { drawCard } from "~/panchang/card/paint";
import { panchangFor } from "~/panchang/facts";
import { FAMILY, skiaMeasure } from "~/patra/paint";
import type { RiverReading } from "~/rivers/feed";

/* The day's card laid out and drawn for real, on CanvasKit with the app's own
   font files. Set PANCHANG_PNG_DIR to keep the PNGs and look at them. */

const { mkdirSync, readFileSync, writeFileSync } = jest.requireActual<{
  mkdirSync(dir: string, options: { recursive: true }): void;
  readFileSync(file: string): Uint8Array;
  writeFileSync(file: string, data: Uint8Array): void;
}>("fs");
const path = jest.requireActual<{ join(...parts: string[]): string }>("path");
const resolve = (id: string) => (require as unknown as { resolve(id: string): string }).resolve(id);

/* As in src/patra/paint.test.ts: the two families under the painter's names. */
function fonts(): SkTypefaceFontProvider {
  const provider = Skia.TypefaceFontProvider.Make();
  const files: [string, string][] = [
    [FAMILY.display, "@expo-google-fonts/eczar/400Regular/Eczar_400Regular.ttf"],
    [FAMILY.display, "@expo-google-fonts/eczar/700Bold/Eczar_700Bold.ttf"],
    [FAMILY.display, "@expo-google-fonts/eczar/800ExtraBold/Eczar_800ExtraBold.ttf"],
    [FAMILY.text, "@expo-google-fonts/martel-sans/400Regular/MartelSans_400Regular.ttf"],
    [FAMILY.text, "@expo-google-fonts/martel-sans/700Bold/MartelSans_700Bold.ttf"],
    [FAMILY.text, "@expo-google-fonts/martel-sans/800ExtraBold/MartelSans_800ExtraBold.ttf"],
  ];
  for (const [family, file] of files) {
    const face = Skia.Typeface.MakeFreeTypeFaceFromData(Skia.Data.fromBytes(new Uint8Array(readFileSync(resolve(file)))));
    if (!face) throw new Error(file);
    provider.registerFont(face, family);
  }
  return provider;
}

const FONTS = fonts();
const measure = skiaMeasure(FONTS);

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const day = (d: string) => panchangFor({ place: TORONTO, timeZone: ZONE, day: d });
const LIVE: RiverReading = {
  reading: { kind: "modelled", cumecs: 797, modelledFor: "2026-12-13", stale: false, percentile: 86, band: "full", series: [] },
  asOf: "2026-12-13T02:00:00Z",
  offline: false,
};

const today = (lang: "en" | "hi") =>
  panchangCardModel({
    p: day("2026-12-13"),
    zone: ZONE,
    lang,
    today: true,
    city: lang === "hi" ? "टोरंटो" : "Toronto",
    occasion: lang === "hi" ? "कार्तिक पूर्णिमा" : "Kartik Purnima",
    river: { name: lang === "hi" ? "गंगा" : "Ganga", city: lang === "hi" ? "हरिद्वार" : "Haridwar", reading: LIVE },
  });

/** Every part at its longest: a two-word tithi, a contested nakshatra, a long occasion, a long city, the river. */
const longest = (lang: "en" | "hi"): PanchangCardModel => {
  const m = today(lang);
  const hi = lang === "hi";
  return {
    ...m,
    what: hi ? "बृहस्पतिवार का पंचांग" : "Wednesday's panchang",
    date: hi ? "बृहस्पतिवार, 30 सितंबर 2026" : "Wednesday, 30 September 2026",
    city: hi ? "सैन फ़्रांसिस्को बे एरिया" : "Kitchener-Cambridge-Waterloo",
    tithi: hi ? "कृष्ण चतुर्दशी" : "Krishna Chaturdashi",
    tithiSub: hi ? "कृष्ण पक्ष, सोम, 14 दिस, 23:59 तक" : "Krishna paksha, the dark half, until Mon, 14 Dec, 23:59",
    occasion: hi
      ? "मार्गशीर्ष शुक्ल एकादशी, गीता जयंती और मोक्षदा एकादशी का स्नान"
      : "Margashirsha Shukla Ekadashi, Gita Jayanti and the Mokshada Ekadashi snan",
    rows: [
      {
        key: "nakshatra",
        label: hi ? "नक्षत्र" : "Nakshatra",
        value: hi ? "उत्तर भाद्रपद, चरण 4" : "Uttara Bhadrapada, pada 4",
        sub: hi
          ? "सीमा पर। कृष्णमूर्ति (केपी) के अनुसार पूर्व भाद्रपद।"
          : "On the edge. By Krishnamurti (KP), Purva Bhadrapada.",
      },
      { key: "sunrise", label: hi ? "सूर्योदय" : "Sunrise", value: hi ? "आज सूर्य दिन भर क्षितिज के नीचे रहेगा" : "The sun stays below the horizon today", sub: null },
      { key: "sunset", label: hi ? "सूर्यास्त" : "Sunset", value: "16:42", sub: null },
      { key: "brahma", label: hi ? "ब्रह्म मुहूर्त" : "Brahma muhurat", value: hi ? "रवि, 13 दिस, 23:40 से 00:28" : "Sun, 13 Dec, 23:40 to 00:28", sub: null },
      { key: "moonrise", label: hi ? "चंद्रोदय" : "Moonrise", value: "10:12", sub: null },
    ],
  };
};

const CASES: Record<string, PanchangCardModel> = {
  "today-en": today("en"),
  "today-hi": today("hi"),
  "another-day-en": panchangCardModel({ p: day("2026-12-08"), zone: ZONE, lang: "en", today: false, city: "Toronto", occasion: null, river: null }),
  "another-day-hi": panchangCardModel({ p: day("2026-12-01"), zone: ZONE, lang: "hi", today: false, city: null, occasion: null, river: null }),
  "longest-en": longest("en"),
  "longest-hi": longest("hi"),
};

const texts = (ops: CardOp[]) => ops.filter((o): o is CardText => o.kind === "text");
const across = (a: { left: number; right: number }, b: { left: number; right: number }) => a.left < b.right - 0.5 && b.left < a.right - 0.5;
const down = (a: { top: number; bottom: number }, b: { top: number; bottom: number }) => a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

describe("the panchang card laid out", () => {
  it.each(Object.keys(CASES))("%s keeps every line inside the 1080 by 1350 frame and its margins", (name) => {
    const { ops } = layoutCard(CASES[name], measure);
    for (const op of texts(ops)) {
      const { left, right } = cardExtent(op);
      expect({ text: op.text, inside: left >= CARD_MARGIN - 0.5 && right <= CARD_W - CARD_MARGIN + 0.5 && op.top >= 0 && op.bottom <= CARD_H }).toEqual({
        text: op.text,
        inside: true,
      });
    }
  });

  it.each(Object.keys(CASES))("%s sets no line over another, over a rule or over the moon", (name) => {
    const { ops } = layoutCard(CASES[name], measure);
    const lines = texts(ops).map((t) => ({ t, ...cardExtent(t) }));
    for (let i = 0; i < lines.length; i += 1) {
      for (let j = i + 1; j < lines.length; j += 1) {
        const a = lines[i];
        const b = lines[j];
        expect({ a: a.t.text, b: b.t.text, clash: across(a, b) && down(a.t, b.t) }).toEqual({ a: a.t.text, b: b.t.text, clash: false });
      }
    }
    for (const rule of ops.filter((o) => o.kind === "rule")) {
      if (rule.kind !== "rule") continue;
      const box = { left: rule.x, right: rule.x + rule.w, top: rule.y, bottom: rule.y + rule.h };
      for (const l of lines) expect({ text: l.t.text, clash: across(l, box) && down(l.t, box) }).toEqual({ text: l.t.text, clash: false });
    }
    const moon = ops.find((o) => o.kind === "moon");
    if (moon && moon.kind === "moon") {
      const box = { left: moon.cx - moon.d / 2, right: moon.cx + moon.d / 2, top: moon.cy - moon.d / 2, bottom: moon.cy + moon.d / 2 };
      for (const l of lines) expect({ text: l.t.text, clash: across(l, box) && down(l.t, box) }).toEqual({ text: l.t.text, clash: false });
    }
  });

  it.each(Object.keys(CASES))("%s ends its words above the river and its sun, and the river keeps its floor", (name) => {
    const { ops } = layoutCard(CASES[name], measure);
    const river = ops.find((o) => o.kind === "river");
    if (!river || river.kind !== "river") throw new Error("no river");
    expect(river.height).toBeGreaterThanOrEqual(RIVER_MIN);
    // The sun stands above the horizon: the words end above its top, too.
    const sunTop = Math.min(river.top, river.top + river.shapes.sun.cy - river.shapes.sun.r);
    for (const op of texts(ops).filter((t) => t.role !== "note" && t.role !== "site")) expect(op.bottom).toBeLessThanOrEqual(sunTop);
  });

  it("sets the tithi as the largest line, the day's name in capitals and the occasion on the tag", () => {
    const { ops } = layoutCard(CASES["today-en"], measure);
    const set = texts(ops);
    const tithi = set.find((t) => t.role === "tithi")!;
    expect(tithi.text).toBe("Shukla Panchami");
    for (const t of set.filter((t) => t.role !== "tithi")) expect(t.style.size).toBeLessThanOrEqual(tithi.style.size);
    expect(set.find((t) => t.role === "headline")!.text).toBe("TODAY'S PANCHANG");
    const tag = ops.find((o) => o.kind === "tag")!;
    const occasion = set.find((t) => t.role === "occasion")!;
    expect(tag.kind === "tag" && occasion.top >= tag.y && occasion.bottom <= tag.y + tag.h).toBe(true);
    expect(set.map((t) => t.text)).toEqual(expect.arrayContaining(["Ganga", "High today", "797 m³/s", "Higher than on 86% of days at this time of year since 1997", "snanify.com"]));
    expect(ops.some((o) => o.kind === "gauge")).toBe(true);
    expect(ops.some((o) => o.kind === "mark")).toBe(true);
  });

  it("keeps every word of a long occasion and a long nakshatra edge, by wrapping or shrinking", () => {
    for (const lang of ["en", "hi"] as const) {
      const model = longest(lang);
      const set = texts(layoutCard(model, measure).ops);
      const of = (role: CardText["role"]) => set.filter((t) => t.role === role).map((t) => t.text).join(" ");
      expect(of("occasion")).toBe(model.occasion);
      expect(of("sub")).toBe(model.rows[0].sub);
      expect(of("tithi")).toBe(model.tithi);
    }
  });

  it("leaves the river's figure and gauge off a card without one", () => {
    const { ops } = layoutCard(CASES["another-day-en"], measure);
    expect(ops.some((o) => o.kind === "gauge")).toBe(false);
    expect(texts(ops).some((t) => t.role === "state" || t.role === "figure")).toBe(false);
  });

  it("draws every case to a 1080 by 1350 PNG", () => {
    const out = process.env.PANCHANG_PNG_DIR;
    for (const [name, model] of Object.entries(CASES)) {
      const surface = Skia.Surface.MakeOffscreen(CARD_W, CARD_H) ?? Skia.Surface.Make(CARD_W, CARD_H);
      if (!surface) throw new Error("no surface");
      drawCard(surface.getCanvas(), model, FONTS);
      surface.flush();
      const image = surface.makeImageSnapshot();
      expect([image.width(), image.height()]).toEqual([CARD_W, CARD_H]);
      const png = image.encodeToBytes(ImageFormat.PNG, 100);
      expect(png.length).toBeGreaterThan(10_000);
      if (out) {
        mkdirSync(out, { recursive: true });
        writeFileSync(path.join(out, `${name}.png`), png);
      }
    }
  });
});
