import { closingRiverShapes, type ClosingRiverShapes } from "@/shared/app";
import type { PanchangCardModel } from "~/panchang/card/model";
import { hasDeva, SHEET, type Measure, type TextStyle, type Weight } from "~/patra/layout";

/* ---------------------------------------------------------------------------
   The day's panchang as an image, 1080 by 1350 (4 : 5, the size WhatsApp
   shows large), as a list of things to draw.

   From the top: the name in Eczar capitals, the date with the city at its
   right, a hard ink rule; the tithi with its paksha as the largest line and
   the moon's phase beside it; the day's occasion on a marigold tag; ruled
   rows (nakshatra, sunrise, sunset, Brahma muhurat, moonrise); today's river
   figure when there is one; the river engraving at the foot with the mark
   and snanify.com. The day palette always, square corners, no shadows.

   Everything is set at a scale. A day with a long tithi, a long occasion and
   every row sets a step smaller until the river at the foot keeps its floor.
   Devanagari sits lower in its line and takes more leading, as on the Patra.

   Pure: the caller passes `measure`, so it runs and is tested without a
   canvas. paint.ts beside it draws the result.
   --------------------------------------------------------------------------- */

export const CARD_W = 1080;
export const CARD_H = 1350;
export const CARD_MARGIN = 64;
const M = CARD_MARGIN;
const R = CARD_W - M;
const IN = R - M;

/** The river at the foot never gets shorter than this. */
export const RIVER_MIN = 96;
/** The horizon sits this far into the river's box. */
const HORIZON = 22;
const SUN_R = 46;
/** The foot's baseline and the river's bottom edge. */
const FOOT_BASELINE = CARD_H - 46;
const RIVER_BOTTOM = CARD_H - 100;
const MARK_D = 46;

export type CardRole = "headline" | "date" | "city" | "tithi" | "tithiSub" | "occasion" | "label" | "value" | "sub" | "river" | "state" | "figure" | "note" | "site";

export type CardText = {
  kind: "text";
  text: string;
  x: number;
  /** The baseline. */
  y: number;
  anchor: "start" | "end";
  style: TextStyle;
  width: number;
  /** The line's top and bottom, for the checks: the baseline less the ascent, plus the descent. */
  top: number;
  bottom: number;
  role: CardRole;
};

export type Box = { x: number; y: number; w: number; h: number };

export type CardOp =
  | { kind: "paper" }
  | CardText
  | ({ kind: "rule" } & Box)
  | ({ kind: "tag" } & Box)
  | { kind: "moon"; cx: number; cy: number; d: number; illumination: number; waxing: boolean }
  | ({ kind: "gauge"; percentile: number } & Box)
  | { kind: "river"; top: number; height: number; shapes: ClosingRiverShapes }
  | { kind: "mark"; cx: number; cy: number; d: number };

const r = (n: number) => Number(n.toFixed(2));

/** The scales tried, largest first. */
const SCALES = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7];

export type CardLayout = { ops: CardOp[]; scale: number };

export function layoutCard(model: PanchangCardModel, measure: Measure): CardLayout {
  let last: CardLayout | null = null;
  for (const s of SCALES) {
    last = layoutAt(model, measure, s);
    const river = last.ops.find((o) => o.kind === "river");
    if (river && river.kind === "river" && river.height >= RIVER_MIN) return last;
  }
  return last as CardLayout;
}

function layoutAt(model: PanchangCardModel, measure: Measure, s: number): CardLayout {
  const ops: CardOp[] = [{ kind: "paper" }];
  const z = (n: number) => Math.round(n * s);

  /** Where a line of a style sits about its baseline: Devanagari hangs lower and stands taller. */
  const metrics = (value: string, size: number) =>
    hasDeva(value) ? { ascent: size * 0.92, descent: size * 0.42, step: size * 1.3 } : { ascent: size * 0.8, descent: size * 0.25, step: size * 1.12 };

  const text = (value: string, o: { x: number; y: number; style: TextStyle; anchor?: "start" | "end"; role: CardRole }): CardText => {
    const m = metrics(value, o.style.size);
    return {
      kind: "text",
      text: value,
      x: r(o.x),
      y: r(o.y),
      anchor: o.anchor ?? "start",
      style: o.style,
      width: measure(value, o.style),
      top: r(o.y - m.ascent),
      bottom: r(o.y + m.descent),
      role: o.role,
    };
  };

  /** A line set smaller until it fits `maxWidth`. */
  const fitted = (value: string, o: { x: number; y: number; style: TextStyle; anchor?: "start" | "end"; role: CardRole; maxWidth: number }): CardText => {
    const set = text(value, o);
    if (set.width <= o.maxWidth) return set;
    const size = Math.floor((o.style.size * o.maxWidth) / set.width);
    return text(value, { ...o, style: { ...o.style, size } });
  };

  /** Greedy by words, at most `max` lines: what is left joins the last line, which is then set smaller to fit. */
  const wrap = (value: string, style: TextStyle, maxWidth: number, max: number): string[] => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (!line || measure(candidate, style) <= maxWidth || lines.length === max - 1) line = candidate;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const display = (size: number, weight: Weight, color: string): TextStyle => ({ face: "display", weight, size, color });
  const plain = (size: number, weight: Weight, color: string): TextStyle => ({ face: "text", weight, size, color });

  /** Set wrapped lines from `top`; returns the lines and where the block ends. */
  const block = (
    value: string,
    o: { x: number; top: number; style: TextStyle; maxWidth: number; max: number; role: CardRole; lead?: number },
  ): { lines: CardText[]; bottom: number } => {
    const lines: CardText[] = [];
    let y = o.top;
    for (const piece of wrap(value, o.style, o.maxWidth, o.max)) {
      const m = metrics(piece, o.style.size);
      const step = m.step * (o.lead ?? 1);
      const set = fitted(piece, { x: o.x, y: y + m.ascent + (step - m.ascent - m.descent) / 2, style: o.style, role: o.role, maxWidth: o.maxWidth });
      /* A wrapped line owns its slot: the lines of one block stack on their steps. */
      lines.push({ ...set, top: r(y), bottom: r(y + step) });
      y += step;
    }
    return { lines, bottom: y };
  };

  let y = z(56);

  /* --- the name, in capitals --------------------------------------------------- */
  {
    const headline = model.what.toUpperCase();
    const size = z(model.lang === "hi" ? 76 : 84);
    const m = metrics(headline, size);
    const set = fitted(headline, { x: M, y: y + m.ascent, style: display(size, 800, SHEET.ink), role: "headline", maxWidth: IN });
    ops.push(set);
    y = set.bottom;
  }

  /* --- the date, and the city at its right -------------------------------------- */
  {
    y += z(20);
    const size = z(34);
    const date = fitted(model.date, { x: M, y: 0, style: plain(size, 700, SHEET.ink), role: "date", maxWidth: IN });
    const m = metrics(model.date, size);
    const baseline = y + m.ascent;
    const room = IN - date.width - z(32);
    const cityWidth = model.city ? measure(model.city, plain(size, 400, SHEET.ink2)) : 0;
    ops.push({ ...date, y: r(baseline), top: r(baseline - m.ascent), bottom: r(baseline + m.descent) });
    y = baseline + m.descent;
    if (model.city) {
      if (cityWidth <= room) {
        ops.push(text(model.city, { x: R, y: baseline, style: plain(size, 400, SHEET.ink2), anchor: "end", role: "city" }));
      } else {
        /* A long date and a long city each keep a line of their own. */
        const mc = metrics(model.city, size);
        const own = fitted(model.city, { x: M, y: y + z(6) + mc.ascent, style: plain(size, 400, SHEET.ink2), role: "city", maxWidth: IN });
        ops.push(own);
        y = own.bottom;
      }
    }
  }

  /* --- a hard ink rule ---------------------------------------------------------- */
  y += z(22);
  const ruleH = 5;
  ops.push({ kind: "rule", x: M, y: r(y), w: IN, h: ruleH });
  y += ruleH;

  /* --- the tithi with its paksha, the moon beside it ------------------------------- */
  {
    y += z(34);
    const top = y;
    const d = z(156);
    const col = IN - d - z(36);
    const big = block(model.tithi, { x: M, top, style: display(z(model.lang === "hi" ? 86 : 92), 800, SHEET.ink), maxWidth: col, max: 2, role: "tithi", lead: 0.9 });
    ops.push(...big.lines);
    let bottom = big.bottom;
    if (model.tithiSub) {
      const sub = block(model.tithiSub, { x: M, top: bottom + z(8), style: plain(z(30), 400, SHEET.ink2), maxWidth: col, max: 2, role: "tithiSub" });
      ops.push(...sub.lines);
      bottom = sub.bottom;
    }
    const height = Math.max(bottom - top, d);
    ops.push({ kind: "moon", cx: r(R - d / 2), cy: r(top + height / 2), d, illumination: model.moon.illumination, waxing: model.moon.waxing });
    y = top + height;
  }

  /* --- the day the river keeps, on a marigold tag -------------------------------- */
  if (model.occasion) {
    y += z(30);
    const pad = z(18);
    const style = display(z(44), 700, SHEET.ink);
    const set = block(model.occasion, { x: M + pad, top: y + pad, style, maxWidth: IN - 2 * pad, max: 2, role: "occasion", lead: 0.95 });
    const w = Math.min(IN, Math.max(...set.lines.map((l) => l.width)) + 2 * pad);
    const h = set.bottom - y + pad;
    ops.push({ kind: "tag", x: M, y: r(y), w: r(w), h: r(h) });
    ops.push(...set.lines);
    y += h;
  }

  /* --- the ruled rows -------------------------------------------------------------- */
  {
    y += z(26);
    const ruleRow = 3;
    const labelW = z(300);
    const valueX = M + labelW;
    const valueW = IN - labelW;
    const pad = z(14);
    ops.push({ kind: "rule", x: M, y: r(y), w: IN, h: ruleRow });
    y += ruleRow;
    for (const row of model.rows) {
      const top = y + pad;
      const value = block(row.value, { x: valueX, top, style: plain(z(34), 400, SHEET.ink), maxWidth: valueW, max: 2, role: "value" });
      let bottom = value.bottom;
      ops.push(...value.lines);
      if (row.sub) {
        const sub = block(row.sub, { x: valueX, top: bottom, style: plain(z(28), 400, SHEET.ink2), maxWidth: valueW, max: 2, role: "sub" });
        ops.push(...sub.lines);
        bottom = sub.bottom;
      }
      const label = block(row.label, { x: M, top, style: display(z(34), 700, SHEET.ink), maxWidth: labelW - z(24), max: 1, role: "label" });
      ops.push(...label.lines);
      bottom = Math.max(bottom, label.bottom);
      y = bottom + pad;
      ops.push({ kind: "rule", x: M, y: r(y), w: IN, h: ruleRow });
      y += ruleRow;
    }
  }

  /* --- today's river: the river and its city, the state, the gauge and the figure --- */
  if (model.river) {
    y += z(28);
    const size = z(32);
    const m = metrics(model.river.name, size);
    const baseline = y + m.ascent;
    const name = text(model.river.name, { x: M, y: baseline, style: plain(size, 700, SHEET.sindoor), role: "river" });
    const rest = fitted(`, ${model.river.city}`, { x: M + name.width, y: baseline, style: plain(size, 400, SHEET.ink2), role: "river", maxWidth: IN - name.width });
    ops.push(name, rest);
    y = Math.max(name.bottom, rest.bottom);
    const state = block(model.river.state, { x: M, top: y + z(6), style: display(z(50), 800, SHEET.ink), maxWidth: IN, max: 1, role: "state", lead: 0.95 });
    ops.push(...state.lines);
    y = state.bottom + z(14);
    /* The gauge first, the exact figure beside it at the right. */
    const gaugeH = z(32);
    const reach = gaugeH * 0.33;
    const figureStyle = plain(z(28), 400, SHEET.ink2);
    const figure = fitted(model.river.figure, { x: R, y: 0, style: figureStyle, anchor: "end", role: "figure", maxWidth: Math.round(IN * 0.58) });
    const gaugeTop = y + reach;
    const fm = metrics(model.river.figure, figure.style.size);
    const fBase = gaugeTop + gaugeH / 2 + (fm.ascent - fm.descent) / 2;
    ops.push({ kind: "gauge", x: M, y: r(gaugeTop), w: r(IN - figure.width - z(32)), h: gaugeH, percentile: model.river.percentile });
    ops.push({ ...figure, y: r(fBase), top: r(fBase - fm.ascent), bottom: r(fBase + fm.descent) });
    y = gaugeTop + gaugeH + reach;
    /* The rank in words, under the gauge across the full measure. */
    const rank = block(model.river.rank, { x: M, top: y + z(8), style: plain(z(26), 400, SHEET.ink2), maxWidth: IN, max: 2, role: "figure" });
    ops.push(...rank.lines);
    y = rank.bottom;
  }

  /* --- the river at the foot, drawn from the day's seed ----------------------------- */
  const shapesAt = (height: number) =>
    closingRiverShapes({
      seed: model.seed,
      percentile: model.river?.percentile ?? null,
      width: CARD_W,
      height,
      horizon: HORIZON,
      sunX: CARD_W - 96 - SUN_R,
      sunR: SUN_R,
    });
  /* The sun stands above the horizon, so the box starts where the sun's top clears the words above it. */
  const probe = shapesAt(RIVER_MIN);
  const riverTop = r(y + z(24) - (probe.sun.cy - probe.sun.r));
  const riverH = r(Math.max(RIVER_BOTTOM - riverTop, 40));
  ops.push({ kind: "river", top: riverTop, height: riverH, shapes: shapesAt(riverH) });

  /* --- the foot: how the day is read, the mark and the address ----------------------- */
  {
    const site = text(model.site, { x: R, y: FOOT_BASELINE, style: plain(32, 700, SHEET.ink), anchor: "end", role: "site" });
    ops.push(site);
    const markX = R - site.width - 14 - MARK_D / 2;
    ops.push({ kind: "mark", cx: r(markX), cy: r(FOOT_BASELINE - 12), d: MARK_D });
    ops.push(
      fitted(model.note, {
        x: M,
        y: FOOT_BASELINE,
        style: plain(26, 400, SHEET.ink2),
        role: "note",
        maxWidth: r(markX - MARK_D / 2 - 28 - M),
      }),
    );
  }

  return { ops, scale: s };
}

/** Where a line of text starts and ends across the image. */
export function cardExtent(op: CardText): { left: number; right: number } {
  const left = op.anchor === "start" ? op.x : op.x - op.width;
  return { left, right: left + op.width };
}
