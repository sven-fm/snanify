import { describe, expect, it } from "vitest";
import { layoutPatra, patraModel, PALETTE, SHEET, type Op, type PatraEntry, type Profile } from "@/shared/app";
import { duotone, paintOps, type SheetAssets } from "@/lib/web/sheet-paint";

/* The browser's painter over the app's layout: paper first, only the layout's
   own words on the canvas, and never the sankalp. */

const entry: PatraEntry = {
  day: "2026-12-14",
  water: "ganga-haridwar",
  madeAt: "2026-12-14T11:40:00.000Z",
  timeZone: "America/Toronto",
  morningNo: 7,
  tithi: { en: "Chaturdashi", hi: "चतुर्दशी" },
  occasion: null,
  reading: {
    kind: "modelled",
    cumecs: 797,
    modelledFor: "2026-12-14",
    stale: false,
    percentile: 62,
    band: "usual",
    series: [],
  },
  imageUri: null,
  shared: false,
  sankalp: "MY OWN WORDS 42",
};

const profile: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city" },
  water: "ganga-haridwar",
  prayerId: "gayatri",
  names: ["Asha Sharma", "आशा शर्मा"],
  photoUri: "portrait-1.jpg",
  sankalp: "MY OWN WORDS 42",
};

type Call = { name: string; args: unknown[] };

/** A context that records every call and every property it is set to. */
function recorder() {
  const calls: Call[] = [];
  const target: Record<string, unknown> = {
    measureText: (t: string) => ({ width: t.length * 20 }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const ctx = new Proxy(target, {
    get(t, key: string) {
      if (key in t) return t[key];
      return (...args: unknown[]) => {
        calls.push({ name: key, args });
      };
    },
    set(t, key: string, value) {
      t[key] = value;
      calls.push({ name: `set:${key}`, args: [value] });
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

const assets: SheetAssets = { plate: null, photo: null, families: { display: "Eczar", text: "Martel Sans" } };
const measure = (t: string) => t.length * 20;

function texts(ops: Op[]): string[] {
  const out: string[] = [];
  for (const op of ops) {
    if (op.kind === "text") out.push(op.text);
    if (op.kind === "seal") out.push(...op.lines.map((l) => l.text));
    if (op.kind === "print" && op.seal) out.push(...op.seal.lines.map((l) => l.text));
  }
  return out;
}

describe("paintOps", () => {
  const model = patraModel({ entry, profile, lang: "en", now: new Date("2026-12-14T12:00:00Z") });
  const ops = layoutPatra(model, measure);

  it("fills the whole sheet with paper first", () => {
    const { ctx, calls } = recorder();
    paintOps(ctx, ops, assets);
    const firstFill = calls.findIndex((c) => c.name === "fillRect");
    expect(calls[firstFill].args).toEqual([0, 0, 1080, 1920]);
    const style = calls.slice(0, firstFill).filter((c) => c.name === "set:fillStyle").pop();
    expect(style?.args[0]).toBe(SHEET.paper);
  });

  it("writes only the layout's words", () => {
    const { ctx, calls } = recorder();
    paintOps(ctx, ops, assets);
    const written = calls.filter((c) => c.name === "fillText").map((c) => c.args[0]);
    expect(written.length).toBeGreaterThan(5);
    const allowed = new Set(texts(ops));
    for (const t of written) expect(allowed.has(t as string)).toBe(true);
  });

  it("never writes the sankalp", () => {
    for (const lang of ["en", "hi"] as const) {
      const m = patraModel({ entry, profile, lang, now: new Date() });
      const { ctx, calls } = recorder();
      paintOps(ctx, layoutPatra(m, measure), assets);
      for (const c of calls.filter((c) => c.name === "fillText")) {
        expect(String(c.args[0])).not.toContain("MY OWN WORDS 42");
      }
    }
  });
});

describe("duotone", () => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  it("sends black to the ink and white to paper2", () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
    duotone(data, PALETTE.day.ink, PALETTE.day.paper2);
    expect([...data.slice(0, 3)]).toEqual(rgb(PALETTE.day.ink));
    expect([...data.slice(4, 7)]).toEqual(rgb(PALETTE.day.paper2));
    expect(data[3]).toBe(255);
  });
});
