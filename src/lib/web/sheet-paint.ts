import { GAUGE_FILLS, gaugeModel, PALETTE, SHEET, type Measure, type Op, type SealOp, type TextOp, type TextStyle } from "@/shared/app";

/* ---------------------------------------------------------------------------
   The Sankalp Patra's layout, painted on a Canvas 2D context at 1080 by 1920.

   A port of the app's painter (apps/mobile/src/patra/paint.ts): the same ops
   from the same `layoutPatra`, drawn with the browser's canvas instead of
   Skia. Text is measured and set with the page's own Eczar and Martel Sans,
   the faces next/font serves, and the browser shapes Devanagari itself. Each
   family list puts the Latin cut and the Devanagari cut first, so a Hindi
   name on an English page sets in Eczar's Devanagari, never in a system face.

   Pure over its context: the tests paint onto a recorder.
   --------------------------------------------------------------------------- */

/** CSS font-family lists for the sheet's two faces. */
export type SheetFamilies = { display: string; text: string };

export type SheetAssets = {
  /** The ghat's plate, or null to leave the picture's space as paper. */
  plate: CanvasImageSource | null;
  /** The person's own photograph, already in its duotone, or null for an empty mount. */
  photo: CanvasImageSource | null;
  families: SheetFamilies;
};

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** The canvas `font` shorthand for a style. */
export function fontOf(style: TextStyle, families: SheetFamilies): string {
  return `${style.weight} ${style.size}px ${families[style.face]}`;
}

/** Widths from the browser's own shaper, kept for the life of the measure. */
export function canvasMeasure(ctx: Ctx, families: SheetFamilies): Measure {
  const cache = new Map<string, number>();
  return (text, style) => {
    if (!text) return 0;
    const key = `${style.face}|${style.weight}|${style.size}|${text}`;
    let width = cache.get(key);
    if (width === undefined) {
      ctx.font = fontOf(style, families);
      width = ctx.measureText(text).width;
      cache.set(key, width);
    }
    return width;
  };
}

/** Split a CSS family list at its top-level commas. */
function familyList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * The two faces as the element sees them: the Latin and the Devanagari cut of
 * each family first, their metric fallbacks after. The element must sit under
 * `devaFontClass` for the Devanagari variables to resolve.
 */
export function sheetFamilies(el: Element): SheetFamilies {
  const style = getComputedStyle(el);
  const read = (name: string) => familyList(style.getPropertyValue(name));
  const join = (latin: string[], deva: string[], plain: string, generic: string) => {
    const first = [latin[0], deva[0]].filter(Boolean);
    const rest = [...latin.slice(1), ...deva.slice(1)];
    // next/font may name both cuts alike ("Eczar" twice, split by unicode-range).
    const list = [...new Set(first.length ? [...first, ...rest] : [`"${plain}"`])];
    return [...list, generic].join(", ");
  };
  return {
    display: join(read("--font-eczar"), read("--font-eczar-deva"), "Eczar", "serif"),
    text: join(read("--font-martel"), read("--font-martel-deva"), "Martel Sans", "sans-serif"),
  };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * The pinned print as the site prints its river pictures: luminance with a
 * touch of contrast (slope 1.1, lift -0.05), mapped onto the line from
 * `dark` in the shadows to `light` in the lights. In place, alpha untouched.
 */
export function duotone(data: Uint8ClampedArray, dark: string, light: string): void {
  const lo = rgb(dark);
  const hi = rgb(light);
  for (let i = 0; i < data.length; i += 4) {
    const luma = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    const t = Math.min(1, Math.max(0, luma * 1.1 - 0.05));
    data[i] = lo[0] + (hi[0] - lo[0]) * t;
    data[i + 1] = lo[1] + (hi[1] - lo[1]) * t;
    data[i + 2] = lo[2] + (hi[2] - lo[2]) * t;
  }
}

/** The print's colours: day ink in the shadows, paper-2 in the lights. */
export const PRINT_DUOTONE = { dark: PALETTE.day.ink, light: PALETTE.day.paper2 } as const;

function sizeOf(image: CanvasImageSource): { w: number; h: number } {
  const i = image as { naturalWidth?: number; naturalHeight?: number; width?: number | { baseVal: { value: number } }; height?: number | { baseVal: { value: number } } };
  const w = i.naturalWidth || (typeof i.width === "number" ? i.width : 0);
  const h = i.naturalHeight || (typeof i.height === "number" ? i.height : 0);
  return { w, h };
}

/** The middle of an image at the aspect of the box it fills: object-fit cover. */
export function coverDraw(ctx: Ctx, image: CanvasImageSource, x: number, y: number, w: number, h: number): void {
  const { w: iw, h: ih } = sizeOf(image);
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(image, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

function circle(ctx: Ctx, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
}

function drawText(ctx: Ctx, op: TextOp, families: SheetFamilies) {
  if (!op.text) return;
  const left = op.anchor === "start" ? op.x : op.anchor === "end" ? op.x - op.width : op.x - op.width / 2;
  ctx.font = fontOf(op.style, families);
  ctx.fillStyle = op.style.color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(op.text, left, op.y);
}

/**
 * The morning seal: a sindoor disc with a hard ink offset, a dashed marigold
 * ring inset, the count in marigold Eczar 800, turned 10deg about its centre.
 */
function drawSeal(ctx: Ctx, op: SealOp, families: SheetFamilies) {
  const { d } = op;
  const rad = d / 2;
  ctx.save();
  ctx.translate(op.cx, op.cy);
  ctx.rotate((10 * Math.PI) / 180);
  ctx.fillStyle = SHEET.ink;
  circle(ctx, d * 0.05, d * 0.05, rad);
  ctx.fill();
  ctx.fillStyle = SHEET.sindoor;
  circle(ctx, 0, 0, rad);
  ctx.fill();
  ctx.strokeStyle = SHEET.marigold;
  ctx.lineWidth = d * 0.026;
  ctx.setLineDash([d * 0.055, d * 0.04]);
  circle(ctx, 0, 0, rad - d * 0.09);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const line of op.lines) drawText(ctx, line, families);
  ctx.restore();
}

/**
 * The gauge: five fills at 1 : 2 : 4 : 2 : 1, an ink frame, a dashed ink line
 * at "usual", and today's sindoor dot ringed in ink. A seasonal median draws
 * no dot and claims nothing about today.
 */
function drawGauge(ctx: Ctx, op: Extract<Op, { kind: "gauge" }>) {
  const { x, y, w, h } = op;
  const model = gaugeModel(op.percentile);
  const frame = h / 8;
  model.segments.forEach((s, i) => {
    ctx.fillStyle = GAUGE_FILLS.day[i];
    ctx.fillRect(x + s.from * w, y, (s.to - s.from) * w, h);
  });
  ctx.strokeStyle = SHEET.ink;
  ctx.lineWidth = frame;
  ctx.strokeRect(x + frame / 2, y + frame / 2, w - frame, h - frame);
  const reach = h * 0.33;
  ctx.setLineDash([frame * 3, frame * 2]);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - reach);
  ctx.lineTo(x + w / 2, y + h + reach);
  ctx.stroke();
  ctx.setLineDash([]);
  if (model.dot !== null) {
    const cx = x + model.dot * w;
    ctx.fillStyle = SHEET.sindoor;
    circle(ctx, cx, y + h / 2, h * 0.5);
    ctx.fill();
    ctx.stroke();
  }
}

/** An SVG path for the canvas, or null where the runtime has no Path2D. */
function pathOf(d: string): Path2D | null {
  try {
    return typeof Path2D === "undefined" ? null : new Path2D(d);
  } catch {
    return null;
  }
}

/** The closing river: the sun cut by the horizon, the teal lines, the marigold path, the ink rule. */
function drawRiver(ctx: Ctx, op: Extract<Op, { kind: "river" }>) {
  const s = op.shapes;
  ctx.save();
  ctx.translate(0, op.top);
  ctx.fillStyle = SHEET.sindoor;
  circle(ctx, s.sun.cx, s.sun.cy, s.sun.r);
  ctx.fill();
  ctx.fillStyle = SHEET.paper;
  ctx.fillRect(s.water.x, s.water.y, s.water.width, s.water.height);
  ctx.save();
  ctx.translate(0, s.top);
  ctx.strokeStyle = SHEET.teal;
  for (const line of s.lines) {
    const path = pathOf(line.d);
    if (!path) continue;
    ctx.globalAlpha = line.opacity;
    ctx.lineWidth = line.width;
    ctx.stroke(path);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = SHEET.marigold;
  for (const d of s.dashes) ctx.fillRect(d.x, d.y, d.width, d.height);
  ctx.restore();
  ctx.fillStyle = SHEET.ink;
  ctx.fillRect(s.rule.x, s.rule.y, s.rule.width, s.rule.height);
  ctx.restore();
}

/** The person's photograph, pinned on the plate on a paper mount with a hard ink offset. */
function drawPrint(ctx: Ctx, op: Extract<Op, { kind: "print" }>, assets: SheetAssets) {
  const { mount: m, pad } = op;
  ctx.save();
  ctx.translate(m.x + m.w / 2, m.y + m.h / 2);
  ctx.rotate((op.turn * Math.PI) / 180);
  ctx.translate(-(m.x + m.w / 2), -(m.y + m.h / 2));
  ctx.fillStyle = SHEET.ink;
  ctx.fillRect(m.x + pad, m.y + pad, m.w, m.h);
  ctx.fillStyle = SHEET.paper;
  ctx.fillRect(m.x, m.y, m.w, m.h);
  const inner = { x: m.x + pad, y: m.y + pad, w: m.w - 2 * pad, h: m.h - 2 * pad };
  if (assets.photo) coverDraw(ctx, assets.photo, inner.x, inner.y, inner.w, inner.h);
  ctx.strokeStyle = SHEET.ink;
  ctx.lineWidth = pad / 3;
  ctx.strokeRect(inner.x, inner.y, inner.w, inner.h);
  if (op.seal) drawSeal(ctx, op.seal, assets.families);
  ctx.restore();
}

/** Paint laid-out operations onto a context in the sheet's own 1080 by 1920 units. */
export function paintOps(ctx: Ctx, ops: Op[], assets: SheetAssets): void {
  for (const op of ops) {
    switch (op.kind) {
      case "paper":
        ctx.fillStyle = SHEET.paper;
        ctx.fillRect(0, 0, 1080, 1920);
        break;
      case "text":
        drawText(ctx, op, assets.families);
        break;
      case "plate":
        if (assets.plate) coverDraw(ctx, assets.plate, op.x, op.y, op.w, op.h);
        break;
      case "print":
        drawPrint(ctx, op, assets);
        break;
      case "seal":
        drawSeal(ctx, op, assets.families);
        break;
      case "gauge":
        drawGauge(ctx, op);
        break;
      case "river":
        drawRiver(ctx, op);
        break;
    }
  }
}

/** Every font shorthand the ops set text in, with the text it sets, for `document.fonts.load`. */
export function fontsUsed(ops: Op[], families: SheetFamilies): { font: string; text: string }[] {
  const by = new Map<string, string>();
  const add = (op: TextOp) => {
    if (!op.text) return;
    const font = fontOf(op.style, families);
    by.set(font, (by.get(font) ?? "") + op.text);
  };
  for (const op of ops) {
    if (op.kind === "text") add(op);
    if (op.kind === "seal") op.lines.forEach(add);
    if (op.kind === "print" && op.seal) op.seal.lines.forEach(add);
  }
  return [...by].map(([font, text]) => ({ font, text }));
}
