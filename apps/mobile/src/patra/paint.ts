import {
  PaintStyle,
  Skia,
  type SkCanvas,
  type SkImage,
  type SkParagraph,
  type SkTypefaceFontProvider,
} from "@shopify/react-native-skia";
import { GAUGE_FILLS, gaugeModel, PALETTE } from "@/shared/app";
import type { PatraModel } from "~/patra/model";
import { layoutPatra, SHEET, type Measure, type Op, type SealOp, type TextOp, type TextStyle } from "~/patra/layout";

/* ---------------------------------------------------------------------------
   The memento's layout, painted on a Skia canvas at 1080 by 1920.

   The same function draws the sheet on screen (PatraCanvas, scaled into a
   Picture) and into the PNG (render.ts, on an offscreen surface), so what the
   person sees is what gets sent.

   Text is set with Skia's paragraph shaper, which spells Devanagari properly,
   in Eczar and Martel Sans only: both carry Devanagari, so a Hindi name on an
   English phone sets in the same family as a Latin one.
   --------------------------------------------------------------------------- */

/** The family names the fonts are registered under. */
export const FAMILY = { display: "Eczar", text: "Martel Sans" } as const;

export type PatraAssets = {
  fonts: SkTypefaceFontProvider;
  /** The ghat's plate, or null to leave the picture's space as paper. */
  plate: SkImage | null;
  /** The person's own photograph, or null for an empty mount. */
  portrait: SkImage | null;
};

function paragraph(fonts: SkTypefaceFontProvider, text: string, style: TextStyle): SkParagraph {
  const builder = Skia.ParagraphBuilder.Make({}, fonts);
  builder.pushStyle({
    fontFamilies: [FAMILY[style.face]],
    fontSize: style.size,
    fontStyle: { weight: style.weight },
    color: Skia.Color(style.color),
  });
  builder.addText(text);
  const p = builder.build();
  p.layout(1e6);
  return p;
}

/** Widths from the shaper, kept for the life of the font set. */
export function skiaMeasure(fonts: SkTypefaceFontProvider): Measure {
  const cache = new Map<string, number>();
  return (text, style) => {
    if (!text) return 0;
    const key = `${style.face}|${style.weight}|${style.size}|${text}`;
    let width = cache.get(key);
    if (width === undefined) {
      width = paragraph(fonts, text, style).getMaxIntrinsicWidth();
      cache.set(key, width);
    }
    return width;
  };
}

function fill(color: string) {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(color));
  return p;
}

function stroke(color: string, width: number) {
  const p = fill(color);
  p.setStyle(PaintStyle.Stroke);
  p.setStrokeWidth(width);
  return p;
}

const rect = (x: number, y: number, w: number, h: number) => Skia.XYWHRect(x, y, w, h);

/** The middle of an image at the aspect of the box it fills: object-fit cover. */
function coverDraw(canvas: SkCanvas, image: SkImage, x: number, y: number, w: number, h: number, paint = Skia.Paint()) {
  const iw = image.width();
  const ih = image.height();
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  paint.setAntiAlias(true);
  canvas.drawImageRect(image, rect((iw - sw) / 2, (ih - sh) / 2, sw, sh), rect(x, y, w, h), paint);
}

/** Black and white with a touch of contrast, for the pinned print (the website's #patra-print). */
/**
 * The pinned print as the site prints its river pictures (`.ink-picture` on
 * the plate): a duotone from day ink in the shadows to the cream of paper-2 in
 * the lights, on the luminance with a touch of contrast (slope 1.1, -0.05).
 */
export const PRINT_MATRIX = duotoneMatrix(PALETTE.day.ink, PALETTE.day.paper2);

/** A 4x5 colour matrix that maps luminance onto the line from `dark` to `light`. */
export function duotoneMatrix(dark: string, light: string, slope = 1.1, lift = -0.05): number[] {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lo = rgb(dark);
  const hi = rgb(light);
  const luma = [0.2126, 0.7152, 0.0722];
  const rows = lo.flatMap((d, c) => {
    const span = hi[c] - d;
    return [...luma.map((w) => Number((w * slope * span).toFixed(5))), 0, Number((d + lift * span).toFixed(5))];
  });
  return [...rows, 0, 0, 0, 1, 0];
}

function drawText(canvas: SkCanvas, fonts: SkTypefaceFontProvider, op: TextOp) {
  if (!op.text) return;
  const p = paragraph(fonts, op.text, op.style);
  const left = op.anchor === "start" ? op.x : op.anchor === "end" ? op.x - op.width : op.x - op.width / 2;
  const baseline = p.getLineMetrics()[0]?.baseline ?? op.style.size * 0.8;
  p.paint(canvas, left, op.y - baseline);
}

/**
 * The morning seal: a sindoor disc with a hard ink offset, a dashed marigold
 * ring inset, the count in marigold Eczar 800, turned 10deg about its centre.
 */
function drawSeal(canvas: SkCanvas, fonts: SkTypefaceFontProvider, op: SealOp) {
  const { d } = op;
  const rad = d / 2;
  canvas.save();
  canvas.translate(op.cx, op.cy);
  canvas.rotate(10, 0, 0);
  canvas.drawCircle(d * 0.05, d * 0.05, rad, fill(SHEET.ink));
  canvas.drawCircle(0, 0, rad, fill(SHEET.sindoor));
  const ring = stroke(SHEET.marigold, d * 0.026);
  ring.setPathEffect(Skia.PathEffect.MakeDash([d * 0.055, d * 0.04], 0));
  canvas.drawCircle(0, 0, rad - d * 0.09, ring);
  for (const line of op.lines) drawText(canvas, fonts, line);
  canvas.restore();
}

/**
 * The gauge: five fills at 1 : 2 : 4 : 2 : 1, an ink frame, a dashed ink line
 * at "usual", and today's sindoor dot ringed in ink. A seasonal median draws
 * no dot and claims nothing about today.
 */
function drawGauge(canvas: SkCanvas, op: Extract<Op, { kind: "gauge" }>) {
  const { x, y, w, h } = op;
  const model = gaugeModel(op.percentile);
  const frame = h / 8;
  model.segments.forEach((s, i) => {
    canvas.drawRect(rect(x + s.from * w, y, (s.to - s.from) * w, h), fill(GAUGE_FILLS.day[i]));
  });
  canvas.drawRect(rect(x + frame / 2, y + frame / 2, w - frame, h - frame), stroke(SHEET.ink, frame));
  const reach = h * 0.33;
  const usual = stroke(SHEET.ink, frame);
  usual.setPathEffect(Skia.PathEffect.MakeDash([frame * 3, frame * 2], 0));
  canvas.drawLine(x + w / 2, y - reach, x + w / 2, y + h + reach, usual);
  if (model.dot !== null) {
    const cx = x + model.dot * w;
    canvas.drawCircle(cx, y + h / 2, h * 0.5, fill(SHEET.sindoor));
    canvas.drawCircle(cx, y + h / 2, h * 0.5, stroke(SHEET.ink, frame));
  }
}

/** The closing river: the sun cut by the horizon, the teal lines, the marigold path, the ink rule. */
function drawRiver(canvas: SkCanvas, op: Extract<Op, { kind: "river" }>) {
  const s = op.shapes;
  canvas.save();
  canvas.translate(0, op.top);
  canvas.drawCircle(s.sun.cx, s.sun.cy, s.sun.r, fill(SHEET.sindoor));
  canvas.drawRect(rect(s.water.x, s.water.y, s.water.width, s.water.height), fill(SHEET.paper));
  canvas.save();
  canvas.translate(0, s.top);
  for (const line of s.lines) {
    const path = Skia.Path.MakeFromSVGString(line.d);
    if (!path) continue;
    const paint = stroke(SHEET.teal, line.width);
    paint.setAlphaf(line.opacity);
    canvas.drawPath(path, paint);
  }
  const marigold = fill(SHEET.marigold);
  for (const d of s.dashes) canvas.drawRect(rect(d.x, d.y, d.width, d.height), marigold);
  canvas.restore();
  canvas.drawRect(rect(s.rule.x, s.rule.y, s.rule.width, s.rule.height), fill(SHEET.ink));
  canvas.restore();
}

function drawPrint(canvas: SkCanvas, fonts: SkTypefaceFontProvider, op: Extract<Op, { kind: "print" }>, portrait: SkImage | null) {
  const { mount: m, pad } = op;
  canvas.save();
  canvas.rotate(op.turn, m.x + m.w / 2, m.y + m.h / 2);
  canvas.drawRect(rect(m.x + pad, m.y + pad, m.w, m.h), fill(SHEET.ink));
  canvas.drawRect(rect(m.x, m.y, m.w, m.h), fill(SHEET.paper));
  const inner = { x: m.x + pad, y: m.y + pad, w: m.w - 2 * pad, h: m.h - 2 * pad };
  if (portrait) {
    const paint = Skia.Paint();
    paint.setColorFilter(Skia.ColorFilter.MakeMatrix(PRINT_MATRIX));
    coverDraw(canvas, portrait, inner.x, inner.y, inner.w, inner.h, paint);
  }
  canvas.drawRect(rect(inner.x, inner.y, inner.w, inner.h), stroke(SHEET.ink, pad / 3));
  if (op.seal) drawSeal(canvas, fonts, op.seal);
  canvas.restore();
}

/** Paint laid-out operations onto a canvas in the sheet's own 1080 by 1920 units. */
export function paintOps(canvas: SkCanvas, ops: Op[], assets: PatraAssets): void {
  const { fonts } = assets;
  for (const op of ops) {
    switch (op.kind) {
      case "paper":
        canvas.drawColor(Skia.Color(SHEET.paper));
        break;
      case "text":
        drawText(canvas, fonts, op);
        break;
      case "plate":
        if (assets.plate) coverDraw(canvas, assets.plate, op.x, op.y, op.w, op.h);
        break;
      case "print":
        drawPrint(canvas, fonts, op, assets.portrait);
        break;
      case "seal":
        drawSeal(canvas, fonts, op);
        break;
      case "gauge":
        drawGauge(canvas, op);
        break;
      case "river":
        drawRiver(canvas, op);
        break;
    }
  }
}

/** Lay the sheet out with Skia's own measurements and paint it. */
export function drawPatra(canvas: SkCanvas, model: PatraModel, assets: PatraAssets): void {
  paintOps(canvas, layoutPatra(model, skiaMeasure(assets.fonts)), assets);
}
