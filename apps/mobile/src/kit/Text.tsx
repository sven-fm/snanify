import { Children, createContext, isValidElement, useContext, type ComponentProps, type ReactNode } from "react";
import { Platform, StyleSheet, Text as RNText, useWindowDimensions, type StyleProp, type TextStyle } from "react-native";
import { holdClock } from "@/shared/app";
import { androidType, hasDevanagari } from "~/kit/androidType";
import { FONTS } from "~/theme/fonts";

/** The most the phone's font size scales the app's type. Past 1.3 the tab bar,
 *  the week's squares and the presses broke at 360 wide, and Devanagari lost
 *  its tops; at 1.3 every screen stands, in both languages. */
export const MAX_TYPE = 1.3;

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

/** The static style with the iOS half-leading added; elsewhere the style as given.
 *  For a Text that is not the app's own, such as Reanimated's Animated.Text. */
export function withLeading<S extends StyleProp<TextStyle>>(style: S, marks = false): S | [S, TextStyle] {
  if (Platform.OS !== "ios") return style;
  const flat: TextStyle = StyleSheet.flatten(style as StyleProp<TextStyle>) ?? {};
  const shift = leadingShift(flat.fontFamily, flat.fontSize, flat.lineHeight);
  // The side's own value, falling back through the shorthands it inherits from.
  const side = (...keys: unknown[]) => Number(keys.find((v) => typeof v === "number")) || 0;
  if (shift > 0 && marks) {
    // iOS draws the line on the foot of its box, so the font's height above a tight line
    // runs out of the view and is cut: empty for Latin, but Devanagari keeps its marks there
    // (the anusvara of गंगा, the matras of सेटिंग्स). The view takes that height in, the line
    // stays where the half-leading puts it, and the margins give the space back.
    return [
      style,
      {
        paddingTop: side(flat.paddingTop, flat.paddingVertical, flat.padding) + 2 * shift,
        marginTop: side(flat.marginTop, flat.marginVertical, flat.margin) - shift,
        marginBottom: side(flat.marginBottom, flat.marginVertical, flat.margin) - shift,
      },
    ];
  }
  if (shift > 0) {
    return [style, { paddingTop: side(flat.paddingTop, flat.paddingVertical, flat.padding) + shift, marginBottom: side(flat.marginBottom, flat.marginVertical, flat.margin) - shift }];
  }
  if (shift < 0) {
    return [style, { paddingBottom: side(flat.paddingBottom, flat.paddingVertical, flat.padding) - shift, marginTop: side(flat.marginTop, flat.marginVertical, flat.margin) + shift }];
  }
  return style;
}

/** Whether any string in the children, spans included, holds Devanagari. */
function devanagariIn(children: ReactNode): boolean {
  return Children.toArray(children).some((c) =>
    typeof c === "string" ? hasDevanagari(c) : isValidElement<{ children?: ReactNode }>(c) ? devanagariIn(c.props.children) : false,
  );
}

export function Text({ style, children, ...rest }: ComponentProps<typeof RNText>) {
  const nested = useContext(Nested);
  const { fontScale } = useWindowDimensions();
  // Only a Text holding another element needs to tell it that it is a span.
  const spans = Children.toArray(children).some(isValidElement);
  // Every said time stays whole on a narrow line: "11:44 AM", "सुबह 5:21".
  const held = typeof children === "string" ? holdClock(children) : Array.isArray(children) ? children.map((c) => (typeof c === "string" ? holdClock(c) : c)) : children;
  const inner = spans ? <Nested.Provider value>{held}</Nested.Provider> : held;
  if (Platform.OS === "android") {
    // Android scales a line's height past the font's cap and clips Devanagari marks at the
    // line box: the type is sized in androidType, with the phone's own scaling off.
    const flat: TextStyle = StyleSheet.flatten(style) ?? {};
    const own = androidType(flat, fontScale || 1, MAX_TYPE, Number(Platform.Version) || 0, !nested && devanagariIn(children));
    return (
      <RNText style={[style, own]} allowFontScaling={false} {...rest}>
        {inner}
      </RNText>
    );
  }
  return (
    <RNText style={nested ? style : withLeading(style, devanagariIn(children))} maxFontSizeMultiplier={MAX_TYPE} {...rest}>
      {inner}
    </RNText>
  );
}
