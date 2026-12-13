import { ClipOp, PaintStyle, Skia, type SkCanvas, type SkTypefaceFontProvider } from "@shopify/react-native-skia";
import { layoutCard, type CardOp, type CardText } from "~/panchang/card/layout";
import type { PanchangCardModel } from "~/panchang/card/model";
import { litPath } from "~/panchang/Moon";
import { SHEET, type Op, type TextOp } from "~/patra/layout";
import { paintOps, skiaMeasure } from "~/patra/paint";

/* ---------------------------------------------------------------------------
   The day's panchang image, painted on a Skia canvas at 1080 by 1350.

   Text, the gauge and the river at the foot go through the Patra's own
   painter (src/patra/paint.ts), so the two images share one hand: the same
   paragraph shaper in Eczar and Martel Sans, the same gauge, the same
   engraving. The rules, the tag, the moon and the mark are drawn here.
   --------------------------------------------------------------------------- */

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

/* The horizon sun on a 48 grid: the numbers of MARK_FULL and `sunPath` in
   src/lib/logo-svg.ts, copied because the app reaches the website's code only
   through src/shared/app.ts (as src/kit/Launch.tsx does). */
const MARK = {
  ring: { r: 21.6, stroke: 2.4 },
  clip: 20,
  horizon: 24.6,
  rule: 1.4,
  sun: "M15.4 24.6A8.6 8.6 0 0 1 32.6 24.6Z",
  water: [
    [8, 29, 32, 1.8],
    [5, 33.4, 38, 2],
    [2, 38, 44, 2.2],
  ],
} as const;

function drawMark(canvas: SkCanvas, op: Extract<CardOp, { kind: "mark" }>) {
  canvas.save();
  canvas.translate(op.cx - op.d / 2, op.cy - op.d / 2);
  canvas.scale(op.d / 48, op.d / 48);
  canvas.drawCircle(24, 24, MARK.ring.r, fill(SHEET.paper));
  canvas.drawCircle(24, 24, MARK.ring.r, stroke(SHEET.ink, MARK.ring.stroke));
  canvas.save();
  const clip = Skia.Path.Circle(24, 24, MARK.clip);
  canvas.clipPath(clip, ClipOp.Intersect, true);
  const sun = Skia.Path.MakeFromSVGString(MARK.sun);
  if (sun) canvas.drawPath(sun, fill(SHEET.sindoor));
  canvas.drawRect(Skia.XYWHRect(0, MARK.horizon, 48, MARK.rule), fill(SHEET.ink));
  const teal = fill(SHEET.teal);
  for (const [x, y, w, h] of MARK.water) canvas.drawRect(Skia.XYWHRect(x, y, w, h), teal);
  canvas.restore();
  canvas.restore();
}

/** The moon as Moon.tsx draws it by day (the sheet is always day): the shadow in ink, the lit part in paper, an ink ring, in a 100 box. */
function drawMoon(canvas: SkCanvas, op: Extract<CardOp, { kind: "moon" }>) {
  canvas.save();
  canvas.translate(op.cx - op.d / 2, op.cy - op.d / 2);
  canvas.scale(op.d / 100, op.d / 100);
  canvas.drawCircle(50, 50, 50, fill(op.illumination > 0.99 ? SHEET.paper : SHEET.ink));
  const lit = litPath(op.illumination, op.waxing);
  const path = lit ? Skia.Path.MakeFromSVGString(lit) : null;
  if (path) canvas.drawPath(path, fill(SHEET.paper));
  canvas.drawCircle(50, 50, 50, stroke(SHEET.ink, 4));
  canvas.restore();
}

/** The tag: marigold, an ink frame drawn inside its edge, square corners. */
function drawTag(canvas: SkCanvas, op: Extract<CardOp, { kind: "tag" }>) {
  const frame = 4;
  canvas.drawRect(Skia.XYWHRect(op.x, op.y, op.w, op.h), fill(SHEET.marigold));
  canvas.drawRect(Skia.XYWHRect(op.x + frame / 2, op.y + frame / 2, op.w - frame, op.h - frame), stroke(SHEET.ink, frame));
}

/** A card line as the Patra painter takes it: its own role means nothing to that painter. */
const asPatraText = (op: CardText): TextOp => ({
  kind: "text",
  text: op.text,
  x: op.x,
  y: op.y,
  anchor: op.anchor,
  style: op.style,
  width: op.width,
  role: "foot",
});

/** Paint laid-out operations onto a canvas in the image's own 1080 by 1350 units. */
export function paintCard(canvas: SkCanvas, ops: CardOp[], fonts: SkTypefaceFontProvider): void {
  const assets = { fonts, plate: null, portrait: null };
  const patra = (op: Op) => paintOps(canvas, [op], assets);
  for (const op of ops) {
    switch (op.kind) {
      case "paper":
        canvas.drawColor(Skia.Color(SHEET.paper));
        break;
      case "text":
        patra(asPatraText(op));
        break;
      case "rule":
        canvas.drawRect(Skia.XYWHRect(op.x, op.y, op.w, op.h), fill(SHEET.ink));
        break;
      case "tag":
        drawTag(canvas, op);
        break;
      case "moon":
        drawMoon(canvas, op);
        break;
      case "gauge":
        patra({ kind: "gauge", x: op.x, y: op.y, w: op.w, h: op.h, percentile: op.percentile });
        break;
      case "river":
        patra(op);
        break;
      case "mark":
        drawMark(canvas, op);
        break;
    }
  }
}

/** Lay the image out with Skia's own measurements and paint it. */
export function drawCard(canvas: SkCanvas, model: PanchangCardModel, fonts: SkTypefaceFontProvider): void {
  paintCard(canvas, layoutCard(model, skiaMeasure(fonts)).ops, fonts);
}
