/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { ImageFormat, Skia, type SkTypefaceFontProvider } from "@shopify/react-native-skia";
import { extent, layoutPatra, MARGIN, PATRA_H, PATRA_W, type Op, type TextOp } from "~/patra/layout";
import { patraModel, type PatraModel } from "~/patra/model";
import { drawPatra, duotoneMatrix, FAMILY, PRINT_MATRIX, skiaMeasure } from "~/patra/paint";
import type { PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, type Profile } from "~/store/profile";

/* The sheet drawn for real, on CanvasKit with the app's own font files: the
   same shaper and painter the phone runs. Set PATRA_PNG_DIR to keep the PNGs
   and look at them. */

/* Node's own modules, typed only as far as used: the app compiles without Node's types. */
const { mkdirSync, readFileSync, writeFileSync } = jest.requireActual<{
  mkdirSync(dir: string, options: { recursive: true }): void;
  readFileSync(file: string): Uint8Array;
  writeFileSync(file: string, data: Uint8Array): void;
}>("fs");
const path = jest.requireActual<{ join(...parts: string[]): string }>("path");
const resolve = (id: string) => (require as unknown as { resolve(id: string): string }).resolve(id);
const APP = resolve("../../package.json").replace(/package\.json$/, "");

const bytes = (file: string) => Skia.Data.fromBytes(new Uint8Array(readFileSync(file)));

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
    const face = Skia.Typeface.MakeFreeTypeFaceFromData(bytes(resolve(file)));
    if (!face) throw new Error(file);
    provider.registerFont(face, family);
  }
  return provider;
}

const FONTS = fonts();
const measure = skiaMeasure(FONTS);
const plate = Skia.Image.MakeImageFromEncoded(bytes(path.join(APP, "assets/ghats/ganga-haridwar.webp")));

const ENTRY: PatraEntry = {
  day: "2026-10-15",
  water: "ganga-haridwar",
  madeAt: "2026-10-15T10:12:00.000Z",
  timeZone: "America/New_York",
  morningNo: 7,
  tithi: { en: "Chaturdashi", hi: "चतुर्दशी" },
  occasion: null,
  reading: { kind: "modelled", cumecs: 797, modelledFor: "2026-10-15", stale: false, percentile: 86, band: "full", series: [] },
  imageUri: null,
  shared: false,
  sankalp: "",
};

const PROFILE: Profile = {
  ...EMPTY_PROFILE,
  place: { lat: 40.71, lon: -74.01, label: "New York", source: "city" },
  water: "ganga-haridwar",
  prayerId: "sapta-nadi",
  names: ["Rekha Sharma", "Anil Sharma"],
  sankalp: "My own words",
};

const LATIN = "Venkataramanan Subramaniam Chandrasekharan Iyer Padmanabhan";
const DEVA = "वेंकटरमन सुब्रमण्यम चंद्रशेखरन अय्यर पद्मनाभन श्रीनिवासन";

const CASES: Record<string, PatraModel> = {
  "five-long-names-en": patraModel({
    entry: ENTRY,
    profile: { ...PROFILE, names: [LATIN, DEVA, LATIN, DEVA, LATIN].map((n) => n.slice(0, 60)) },
    lang: "en",
    now: new Date(),
  }),
  "five-long-names-hi": patraModel({
    entry: ENTRY,
    profile: { ...PROFILE, names: [DEVA, LATIN, DEVA, LATIN, DEVA].map((n) => n.slice(0, 60)) },
    lang: "hi",
    now: new Date(),
  }),
  "devanagari-name-en": patraModel({
    entry: ENTRY,
    profile: { ...PROFILE, names: ["रेखा शर्मा", "Anil Sharma"], photoUri: "portrait" },
    lang: "en",
    now: new Date(),
  }),
  "latin-name-hi-first-morning": patraModel({
    entry: { ...ENTRY, morningNo: 1 },
    profile: { ...PROFILE, names: ["Rekha Sharma", "अनिल शर्मा", "Meera"] },
    lang: "hi",
    now: new Date(),
  }),
  "seasonal-median-en": patraModel({
    entry: { ...ENTRY, reading: { kind: "normal", cumecs: 717, forDate: "2026-10-15" } },
    profile: PROFILE,
    lang: "en",
    now: new Date(),
  }),
};

const texts = (ops: Op[]) => ops.filter((o): o is TextOp => o.kind === "text");

describe("the Patra drawn on CanvasKit", () => {
  it.each(Object.keys(CASES))("%s keeps every line inside its column", (name) => {
    const ops = layoutPatra(CASES[name], measure);
    for (const op of texts(ops)) {
      const { left, right } = extent(op);
      expect({ text: op.text, left: left >= MARGIN - 0.5, right: right <= PATRA_W - MARGIN + 0.5 }).toEqual({
        text: op.text,
        left: true,
        right: true,
      });
    }
    const river = ops.find((o) => o.kind === "river");
    expect(river && river.kind === "river" && river.height >= 160).toBe(true);
  });

  it.each(["five-long-names-en", "five-long-names-hi"])("%s sets all five names, each on its own lines", (name) => {
    const lines = texts(layoutPatra(CASES[name], measure)).filter((o) => o.role === "name");
    const set = lines.map((l) => l.text).join(" ");
    for (const n of CASES[name].names) {
      for (const word of n.toUpperCase().split(" ")) expect(set).toContain(word);
    }
  });

  it("sets a Devanagari name on an English phone in the same family as a Latin one", () => {
    const names = texts(layoutPatra(CASES["devanagari-name-en"], measure)).filter((o) => o.role === "name");
    expect(names.map((n) => n.text)).toEqual(["रेखा शर्मा", "ANIL SHARMA"]);
    expect(new Set(names.map((n) => `${n.style.face} ${n.style.weight}`)).size).toBe(1);
    // Shaped, not missing: a Devanagari line has real width.
    expect(names[0].width).toBeGreaterThan(names[0].style.size * 2);
  });

  it("draws every case to a 1080 by 1920 PNG", () => {
    const out = process.env.PATRA_PNG_DIR;
    for (const [name, model] of Object.entries(CASES)) {
      const surface = Skia.Surface.MakeOffscreen(PATRA_W, PATRA_H) ?? Skia.Surface.Make(PATRA_W, PATRA_H);
      if (!surface) throw new Error("no surface");
      drawPatra(surface.getCanvas(), model, { fonts: FONTS, plate, portrait: model.photoUri ? plate : null });
      surface.flush();
      const image = surface.makeImageSnapshot();
      expect([image.width(), image.height()]).toEqual([PATRA_W, PATRA_H]);
      const png = image.encodeToBytes(ImageFormat.PNG, 100);
      expect(png.length).toBeGreaterThan(10_000);
      if (out) {
        mkdirSync(out, { recursive: true });
        writeFileSync(path.join(out, `${name}.png`), png);
      }
    }
  });
});

describe("the pinned print's duotone", () => {
  const apply = (m: number[], [r, g, b]: number[]) =>
    [0, 1, 2].map((c) => Math.min(1, Math.max(0, m[c * 5] * r + m[c * 5 + 1] * g + m[c * 5 + 2] * b + m[c * 5 + 4])));
  const hex = (rgb: number[]) => "#" + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");

  it("prints like the site's river pictures: shadows in day ink, lights in cream paper-2", () => {
    const m = duotoneMatrix("#141210", "#eae0c9", 1, 0);
    expect(hex(apply(m, [0, 0, 0]))).toBe("#141210");
    expect(hex(apply(m, [1, 1, 1]))).toBe("#eae0c9");
  });

  it("is the matrix the print uses, with its touch of contrast", () => {
    const mid = apply(PRINT_MATRIX, [0.5, 0.5, 0.5]);
    // A warm mid-tone: red above blue, as cream over ink is.
    expect(mid[0]).toBeGreaterThan(mid[2]);
  });
});
