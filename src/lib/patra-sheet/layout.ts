import { closingRiverShapes, type ClosingRiverShapes } from "@/lib/engraving";
import { PALETTE } from "@/lib/palette";
import type { PatraModel } from "./model";

/* ---------------------------------------------------------------------------
   The memento's layout, 1080 by 1920, as a list of things to draw.

   A port of `tallSvg` with the MEMENTO format in src/lib/patra-image.ts, the
   owner's approved cut (docs/design/v3-mockups/patra-names-v3.html at four
   times its size): every distance below is that file's. The website sets its
   letters with HarfBuzz; the phone measures them with Skia. Both hand a width
   to the same arithmetic, so a sheet breaks its names and drops its prayer
   lines the way the website's does.

   Pure: the caller passes `measure`, so the layout runs and is tested without
   a canvas. apps/mobile/src/patra/paint.ts draws the result on the phone.
   --------------------------------------------------------------------------- */

export const PATRA_W = 1080;
export const PATRA_H = 1920;
/** The side margin, and the column it leaves. */
export const MARGIN = 64;
const R = PATRA_W - MARGIN;
const IN = R - MARGIN;

const { day } = PALETTE;
export const SHEET = { paper: day.paper, ink: day.ink, ink2: day.ink2, sindoor: day.sindoor, marigold: day.marigold, teal: day.teal };

/** Eczar for display, Martel Sans for text: both carry Devanagari. */
export type Face = "display" | "text";
/** The app's `Weight`, renamed so it cannot be taken for a touch's weight. */
export type SheetWeight = 400 | 700 | 800;
export type TextStyle = { face: Face; weight: SheetWeight; size: number; color: string };
/** The advance width of a run of text in a style. */
export type Measure = (text: string, style: TextStyle) => number;

export type TextOp = {
  kind: "text";
  text: string;
  x: number;
  /** The baseline. */
  y: number;
  anchor: "start" | "middle" | "end";
  style: TextStyle;
  /** Measured at the size it is set at. */
  width: number;
  role: "header" | "date" | "name" | "place" | "prayer" | "state" | "sentence" | "figure" | "foot" | "site" | "seal";
};

export type SealOp = {
  kind: "seal";
  cx: number;
  cy: number;
  d: number;
  /** The two lines, placed about the seal's own centre. */
  lines: [TextOp, TextOp];
};

export type Box = { x: number; y: number; w: number; h: number };

export type Op =
  | { kind: "paper" }
  | TextOp
  | ({ kind: "plate" } & Box)
  | { kind: "print"; mount: Box; pad: number; turn: number; seal: SealOp | null }
  | SealOp
  | ({ kind: "gauge"; percentile: number | null } & Box)
  | { kind: "river"; top: number; height: number; shapes: ClosingRiverShapes };

const r = (n: number) => Number(n.toFixed(2));

export function hasDeva(text: string): boolean {
  return /[ऀ-ॿ]/.test(text);
}

const FORMAT = {
  pic: 440,
  mount: 288,
  gapNames: 72,
  gapPrayer: 64,
  gapState: 72,
  gapRiver: 120,
  prayerSize: 46,
  riverMin: 160,
  sunR: 68,
};

/** The name sizes for one or two, three, and four or five names; a row down only when the river needs room. */
const NAME_TIERS = [
  [84, 68, 56],
  [72, 58, 48],
  [60, 50, 40],
  [48, 40, 34],
] as const;

/** The horizon sits this far into the river's box; the sun rises above it. */
const HORIZON = 24;

type NameLine = { text: string; tier: number; step: number };

export function layoutPatra(model: PatraModel, measure: Measure): Op[] {
  const ops: Op[] = [{ kind: "paper" }];
  const hi = model.lang === "hi";

  const text = (
    value: string,
    o: { x: number; y: number; style: TextStyle; anchor?: TextOp["anchor"]; role: TextOp["role"] },
  ): TextOp => ({
    kind: "text",
    text: value,
    x: o.x,
    y: o.y,
    anchor: o.anchor ?? "start",
    style: o.style,
    width: measure(value, o.style),
    role: o.role,
  });

  /** Set a line, shrinking it until it fits `maxWidth` if it would not. */
  const fitted = (
    value: string,
    o: { x: number; y: number; style: TextStyle; anchor?: TextOp["anchor"]; role: TextOp["role"]; maxWidth: number },
  ): TextOp => {
    const set = text(value, o);
    if (set.width <= o.maxWidth) return set;
    const size = Math.floor((o.style.size * o.maxWidth) / set.width);
    return text(value, { ...o, style: { ...o.style, size } });
  };

  /** Greedy by words; a single word wider than the column keeps its own line. */
  const wrap = (value: string, style: TextStyle, maxWidth: number): string[] => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (!line || measure(candidate, style) <= maxWidth) line = candidate;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const display = (size: number, weight: SheetWeight, color: string): TextStyle => ({ face: "display", weight, size, color });
  const plain = (size: number, weight: SheetWeight, color: string): TextStyle => ({ face: "text", weight, size, color });

  /* --- header: the sheet's name in sindoor, the date and the tithi --------- */
  const headY = 100;
  const title = text(model.header, { x: MARGIN, y: headY, style: display(36, 700, SHEET.sindoor), role: "header" });
  ops.push(title);
  ops.push(
    fitted(model.dateLine, {
      x: R,
      y: headY,
      style: plain(30, 400, SHEET.ink2),
      anchor: "end",
      role: "date",
      maxWidth: IN - title.width - 32,
    }),
  );

  /* --- the ghat, full width ------------------------------------------------- */
  const picTop = 152;
  const picBottom = picTop + FORMAT.pic;
  ops.push({ kind: "plate", x: MARGIN, y: picTop, w: IN, h: FORMAT.pic });

  /* --- the print, pinned right and centred on the picture, and the seal ----- */
  const seal = (words: string, cx: number, cy: number, d: number): SealOp => {
    const space = words.indexOf(" ");
    const first = space < 0 ? words : words.slice(0, space);
    const second = space < 0 ? "" : words.slice(space + 1);
    const size = r(d * 0.15);
    const step = r(size * (hi ? 1.2 : 1.05));
    const lift = r(size * 0.34);
    const style = display(size, 800, SHEET.marigold);
    return {
      kind: "seal",
      cx: r(cx),
      cy: r(cy),
      d,
      lines: [
        text(first, { x: 0, y: r(lift - step / 2), style, anchor: "middle", role: "seal" }),
        text(second, { x: 0, y: r(lift + step / 2), style, anchor: "middle", role: "seal" }),
      ],
    };
  };

  if (model.photoUri) {
    const mh = FORMAT.mount;
    const mw = r((mh * 5) / 6);
    const pad = r(mh / 24);
    const mx = r(R - mh * 0.36 - mw);
    const my = r(picTop + (FORMAT.pic - mh) / 2);
    /* Set outward from the print's top-right corner, so it only just touches
       the photograph and stays clear of a face. */
    const d = r(mh * 0.53);
    ops.push({
      kind: "print",
      mount: { x: mx, y: my, w: mw, h: mh },
      pad,
      turn: 3,
      seal: model.badge ? seal(model.badge, mx + mw + d * 0.18, my - d * 0.13, d) : null,
    });
  } else if (model.badge) {
    /* With no print to pin it to, the seal sits at the picture's corner. */
    const d = r(FORMAT.mount * 0.53);
    ops.push(seal(model.badge, R - d / 2 - 20, picTop + d * 0.37, d));
  }

  /* --- the parts below the picture, measured before they are placed --------- */
  const prayerStyle = display(FORMAT.prayerSize, 400, SHEET.ink);
  const prayerLines = model.prayer.flatMap((line) => wrap(line, prayerStyle, IN));
  const prayerStep = r(FORMAT.prayerSize * 1.5);
  const sentence = model.sentence;

  const namesTop = picBottom + FORMAT.gapNames;
  const footBaseline = PATRA_H - 56;
  const riverBottom = PATRA_H - 120;
  /* The state block: the word, the plain line, the gauge. */
  const stateHeight = 56 + (sentence ? 48 : 0) + 28 + 48;
  const height = (lines: NameLine[]) => lines.reduce((sum, l) => sum + l.step, 0);
  /* Where the river's box starts, under names of a height and k prayer lines. */
  const riverTopAt = (namesHeight: number, k: number) =>
    r(namesTop + namesHeight + 50) +
    14 +
    (k > 0 ? FORMAT.gapPrayer + k * prayerStep : 0) +
    FORMAT.gapState +
    stateHeight +
    FORMAT.gapRiver -
    HORIZON;
  const fits = (namesHeight: number, k: number) => riverBottom - riverTopAt(namesHeight, k) >= FORMAT.riverMin;

  const column = model.nameSize === 21 ? 0 : model.nameSize === 17 ? 1 : 2;
  const nameLines = (tier: number): NameLine[] =>
    model.names.flatMap((name) =>
      /* A long name wraps under itself; never two names on one line. */
      wrap(name.toUpperCase(), display(tier, 800, SHEET.ink), IN).map((piece) => ({
        text: piece,
        tier,
        step: r(tier * (hasDeva(piece) ? 1.22 : 1.05)),
      })),
    );

  /* Names first at the size their count calls for. When five long names
     would push the river past its floor even with the prayer gone, they step
     down a row at a time; at the last row, lines leave from the end. */
  let names: NameLine[] = [];
  for (const tiers of NAME_TIERS) {
    names = nameLines(tiers[column]);
    if (fits(height(names), 0)) break;
  }
  while (names.length > 1 && !fits(height(names), 0)) names = names.slice(0, -1);
  const placeBaseline = r(namesTop + height(names) + 50);
  const placeBottom = placeBaseline + 14;

  /* The river shortens as names are added. When even its shortest would not
     fit, the prayer gives up lines from the end. */
  let keep = prayerLines.length;
  while (keep > 0 && !fits(height(names), keep)) keep -= 1;

  /* --- names, place, prayer -------------------------------------------------- */
  let y = namesTop;
  for (const line of names) {
    const baseline = r(y + line.tier * (hasDeva(line.text) ? 0.92 : 0.8));
    /* A single word wider than the column is set smaller rather than broken. */
    ops.push(
      fitted(line.text, { x: MARGIN, y: baseline, style: display(line.tier, 800, SHEET.ink), role: "name", maxWidth: IN }),
    );
    y += line.step;
  }

  {
    const { before, river, rest } = model.place;
    const at = (s: number) => [plain(s, 400, SHEET.ink), plain(s, 700, SHEET.sindoor), plain(s, 400, SHEET.ink)] as const;
    let s = 40;
    const whole = (sz: number) => {
      const [a, b, c] = at(sz);
      return measure(before, a) + measure(river, b) + measure(rest, c);
    };
    const w = whole(s);
    if (w > IN) s = Math.floor((s * IN) / w);
    const [a, b, c] = at(s);
    const first = text(before, { x: MARGIN, y: placeBaseline, style: a, role: "place" });
    const second = text(river, { x: r(MARGIN + first.width), y: placeBaseline, style: b, role: "place" });
    const third = text(rest, { x: r(MARGIN + first.width + second.width), y: placeBaseline, style: c, role: "place" });
    ops.push(...[first, second, third].filter((t) => t.text));
  }

  y = placeBottom;
  if (keep > 0) {
    y += FORMAT.gapPrayer;
    for (const line of prayerLines.slice(0, keep)) {
      ops.push(text(line, { x: MARGIN, y: r(y + FORMAT.prayerSize * 0.95), style: prayerStyle, role: "prayer" }));
      y += prayerStep;
    }
  }

  /* --- how the river ran ------------------------------------------------------ */
  y += FORMAT.gapState;
  ops.push(fitted(model.state, { x: MARGIN, y: r(y + 46), style: display(60, 800, SHEET.ink), role: "state", maxWidth: IN }));
  y += 56;
  if (sentence) {
    ops.push(fitted(sentence, { x: MARGIN, y: r(y + 38), style: plain(34, 400, SHEET.ink2), role: "sentence", maxWidth: IN }));
    y += 48;
  }
  y += 28;
  const gaugeTop = y;
  const gaugeH = 48;
  /* The figure and its rank, small at the right, level with the gauge's foot.
     A seasonal median has no figure of the day; its label stands alone. */
  const small = plain(30, 400, SHEET.ink2);
  const proof: TextOp[] = [];
  if (model.figure) proof.push(text(model.figure, { x: R, y: r(gaugeTop + gaugeH - 42), style: small, anchor: "end", role: "figure" }));
  proof.push(text(model.figureNote, { x: R, y: r(gaugeTop + gaugeH), style: small, anchor: "end", role: "figure" }));
  ops.push(...proof);
  const gaugeW = r(IN - Math.max(...proof.map((p) => p.width)) - 40);
  ops.push({ kind: "gauge", x: MARGIN, y: gaugeTop, w: gaugeW, h: gaugeH, percentile: model.percentile });
  y = gaugeTop + gaugeH;

  /* --- the closing river, drawn from the day's seed --------------------------- */
  const riverTop = r(y + FORMAT.gapRiver - HORIZON);
  const riverH = r(Math.max(riverBottom - riverTop, 48));
  ops.push({
    kind: "river",
    top: riverTop,
    height: riverH,
    shapes: closingRiverShapes({
      seed: model.riverSeed,
      percentile: model.percentile,
      width: PATRA_W,
      height: riverH,
      horizon: HORIZON,
      sunX: PATRA_W - 104 - FORMAT.sunR,
      sunR: FORMAT.sunR,
    }),
  });

  /* --- the foot: the person's clock, India's, the distance, the address ------- */
  const site = text(model.footer.site, { x: R, y: footBaseline, style: plain(32, 700, SHEET.ink), anchor: "end", role: "site" });
  ops.push(site);
  const { local, ist, km } = model.footer;
  ops.push(
    fitted([local, ist, km].filter(Boolean).join(", "), {
      x: MARGIN,
      y: footBaseline,
      style: plain(32, 400, SHEET.ink2),
      role: "foot",
      maxWidth: IN - site.width - 32,
    }),
  );

  return ops;
}

/** Where a line of text starts and ends across the sheet. */
export function extent(op: TextOp): { left: number; right: number } {
  const left = op.anchor === "start" ? op.x : op.anchor === "end" ? op.x - op.width : op.x - op.width / 2;
  return { left, right: left + op.width };
}
