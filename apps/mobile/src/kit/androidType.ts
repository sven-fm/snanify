import type { TextStyle } from "react-native";
import { FONTS } from "~/theme/fonts";

/* Android's type, sized here rather than by React Native. Two Android behaviours forced it.

   1. Since Android 14 the phone's font size scales sizes on a curve: 10 sp grows to 13 at
      1.3 but 26 sp only to 27.6, and 34 sp not at all. React Native caps a font size at
      maxFontSizeMultiplier but converts lineHeight and letterSpacing through the same curve
      with no cap. So at 1.3 a line set 15 on 26 became 19.5 on 27.6, too tight for
      Devanagari, and at 2.0 the font stopped at 1.3 while its line kept growing (13 sp to
      25), so the week's squares overflowed. Here the font follows Android's own curve up to
      MAX_TYPE, and the line and the tracking follow the font, as on the iPhone.
   2. Android draws a line's glyphs inside a box of exactly its lineHeight and clips the
      text view at that box. Eczar and Martel Sans carry tall marks (the tops of ि and ी,
      the reph, ु and ू below), so a Devanagari line set tighter than the font's own height
      lost them, Eczar's display lines even at 1.0. A Devanagari line here gets room inside
      the view for its marks, and gives it back in the margin, so the layout keeps its
      height. Latin text is left as it is. */

/** Android's font scale curves (FontScaleConverterFactory, Android 14 and later): sp to dp. */
const SP = [8, 10, 12, 14, 18, 20, 24, 30, 100];
const CURVES: [number, number[]][] = [
  [1.05, [8.4, 10.5, 12.6, 14.8, 18.6, 20.6, 24.4, 30, 100]],
  [1.1, [8.8, 11, 13.2, 15.6, 19.2, 21.2, 24.8, 30, 100]],
  [1.15, [9.2, 11.5, 13.8, 16.4, 19.8, 21.8, 25.2, 30, 100]],
  [1.2, [9.6, 12, 14.4, 17.2, 20.4, 22.4, 25.6, 30, 100]],
  [1.3, [10.4, 13, 15.6, 18.8, 21.6, 23.6, 26.4, 30, 100]],
  [1.5, [12, 15, 18, 22, 24, 26, 28, 30, 100]],
  [1.8, [14.4, 18, 21.6, 24.4, 27.6, 30.8, 32.8, 34.8, 100]],
  [2, [16, 20, 24, 26, 30, 34, 36, 38, 100]],
];

function along(sp: number, dp: number[]): number {
  if (sp >= SP[SP.length - 1]) return sp * (dp[dp.length - 1] / SP[SP.length - 1]);
  let i = 0;
  while (SP[i] < sp) i++;
  if (SP[i] === sp) return dp[i];
  const [s0, d0] = i === 0 ? [0, 0] : [SP[i - 1], dp[i - 1]];
  return d0 + ((sp - s0) / (SP[i] - s0)) * (dp[i] - d0);
}

/** One sp in dp at the phone's font scale, as Android converts it. Exported for the test. */
export function spToDp(sp: number, scale: number, apiLevel: number): number {
  if (apiLevel < 34 || scale < CURVES[0][0] - 0.01) return sp * scale;
  const hi = CURVES.findIndex(([s]) => s >= scale);
  if (hi < 0) return sp * scale;
  if (CURVES[hi][0] === scale || hi === 0) return along(sp, CURVES[hi][1]);
  const [s0, c0] = CURVES[hi - 1];
  const [s1, c1] = CURVES[hi];
  const t = (scale - s0) / (s1 - s0);
  // Android interpolates between the two neighbouring curves at the common sizes.
  return along(sp, SP.map((x) => along(x, c0) + t * (along(x, c1) - along(x, c0))));
}

/** The ink of each family's Devanagari over the em, above and below the baseline, and its
 *  hhea ascent and descent, read from the font files. */
const FACE: Record<string, { ascent: number; descent: number; top: number; bottom: number }> = {
  [FONTS.display]: { ascent: 1.143, descent: 0.634, top: 1.143, bottom: 0.634 },
  [FONTS.displayBold]: { ascent: 1.143, descent: 0.634, top: 1.111, bottom: 0.594 },
  [FONTS.text]: { ascent: 1.15, descent: 0.674, top: 1.071, bottom: 0.519 },
  [FONTS.textBold]: { ascent: 1.15, descent: 0.674, top: 1.11, bottom: 0.597 },
  [FONTS.textHeavy]: { ascent: 1.15, descent: 0.674, top: 1.13, bottom: 0.635 },
};

const DEVANAGARI = /[ऀ-ॿ꣠-ꣿ]/;
export const hasDevanagari = (s: string) => DEVANAGARI.test(s);

const round = (n: number) => Math.round(n * 100) / 100;
const side = (...keys: unknown[]) => Number(keys.find((v) => typeof v === "number")) || 0;

/** The style's size, line and tracking in dp at the phone's font scale, capped at `cap`,
 *  for a Text whose own font scaling is off; and for a Devanagari line set tighter than
 *  its marks, the room for them (padding) given back in the margin. */
export function androidType(flat: TextStyle, scale: number, cap: number, apiLevel: number, devanagari: boolean): TextStyle {
  const out: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {};
  const size = typeof flat.fontSize === "number" ? flat.fontSize : 14;
  const font = Math.min(spToDp(size, scale, apiLevel), size * Math.max(1, Math.min(scale, cap)));
  const k = font / size;
  if (k !== 1) {
    if (typeof flat.fontSize === "number") out.fontSize = round(font);
    if (typeof flat.lineHeight === "number") out.lineHeight = round(flat.lineHeight * k);
    if (typeof flat.letterSpacing === "number") out.letterSpacing = round(flat.letterSpacing * k);
  }
  const line = typeof flat.lineHeight === "number" ? flat.lineHeight * k : null;
  const face = typeof flat.fontFamily === "string" ? FACE[flat.fontFamily] : undefined;
  if (!devanagari || line === null || !face || typeof flat.fontSize !== "number") return out;
  // React Native splits the leading evenly above and below (CustomLineHeightSpan).
  const half = ((face.ascent + face.descent) * font - line) / 2;
  if (half <= 0) return out;
  // Half a dp more each way covers the rounding to whole pixels.
  const up = round(Math.max(0, face.top * font - (face.ascent * font - half)) + 0.5);
  const down = round(Math.max(0, face.bottom * font - (face.descent * font - half)) + 0.5);
  out.paddingTop = side(flat.paddingTop, flat.paddingVertical, flat.padding) + up;
  out.marginTop = side(flat.marginTop, flat.marginVertical, flat.margin) - up;
  out.paddingBottom = side(flat.paddingBottom, flat.paddingVertical, flat.padding) + down;
  out.marginBottom = side(flat.marginBottom, flat.marginVertical, flat.margin) - down;
  return out;
}
