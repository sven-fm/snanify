import { Children, createContext, isValidElement, useContext, type ComponentProps } from "react";
import { Platform, StyleSheet, Text as RNText } from "react-native";
import { FONTS } from "~/theme/fonts";

/* The app's Text. On iOS a line whose lineHeight differs from the font's own
   height sits on the bottom of its line box; the web centres it. Eczar and
   Martel Sans carry tall vertical metrics (for Devanagari), so with the tight
   leading the design sets, Latin type rode high on iOS and Eczar's capitals
   were clipped at the top. This moves each line down by half the difference,
   which is the web's half-leading, and gives the space back below so the
   layout keeps its height. A span inside another Text is left alone. */

/** hhea ascent + descent over the em, read from the font files. */
const NATURAL: Record<string, number> = {
  [FONTS.display]: (1143 + 634) / 1000,
  [FONTS.displayBold]: (1143 + 634) / 1000,
  [FONTS.text]: (1150 + 674) / 1000,
  [FONTS.textBold]: (1150 + 674) / 1000,
  [FONTS.textHeavy]: (1150 + 674) / 1000,
};

const Nested = createContext(false);

/** The shift for one line on iOS: positive moves the line down. Exported for the test. */
export function leadingShift(fontFamily: unknown, fontSize: unknown, lineHeight: unknown): number {
  if (typeof fontFamily !== "string" || typeof fontSize !== "number" || typeof lineHeight !== "number") return 0;
  const natural = NATURAL[fontFamily];
  if (!natural) return 0;
  return Math.round(((natural * fontSize - lineHeight) / 2) * 100) / 100;
}

export function Text({ style, children, ...rest }: ComponentProps<typeof RNText>) {
  const nested = useContext(Nested);
  let adjusted = style;
  if (Platform.OS === "ios" && !nested) {
    const flat = StyleSheet.flatten(style) ?? {};
    const shift = leadingShift(flat.fontFamily, flat.fontSize, flat.lineHeight);
    // The side's own value, falling back through the shorthands it inherits from.
    const side = (...keys: unknown[]) => Number(keys.find((v) => typeof v === "number")) || 0;
    const padTop = side(flat.paddingTop, flat.paddingVertical, flat.padding);
    const padBottom = side(flat.paddingBottom, flat.paddingVertical, flat.padding);
    const marTop = side(flat.marginTop, flat.marginVertical, flat.margin);
    const marBottom = side(flat.marginBottom, flat.marginVertical, flat.margin);
    if (shift > 0) {
      adjusted = [style, { paddingTop: padTop + shift, marginBottom: marBottom - shift }];
    } else if (shift < 0) {
      adjusted = [style, { paddingBottom: padBottom - shift, marginTop: marTop + shift }];
    }
  }
  // Only a Text holding another element needs to tell it that it is a span.
  const spans = Children.toArray(children).some(isValidElement);
  return (
    <RNText style={adjusted} {...rest}>
      {spans ? <Nested.Provider value>{children}</Nested.Provider> : children}
    </RNText>
  );
}
