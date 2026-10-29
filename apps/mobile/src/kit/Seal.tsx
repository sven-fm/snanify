import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Svg, { Circle } from "react-native-svg";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The seal: a round sindoor stamp, marigold Eczar 800 lettering, a dashed
   marigold ring inset 6pt, turned +10deg like the morning badge. Never under
   66pt. The disc is SVG; the words sit over it as type. */

const MIN = 66;
const RING = 6;
const TURN = 10;

export function Seal({ text, size = 78 }: { text: string; size?: number }) {
  const k = useTokens();
  const lang = useLang();
  const s = Math.max(MIN, size);
  const c = s / 2;
  const fontSize = Math.round(s * 0.15);

  return (
    <View style={[styles.root, { width: s, height: s, transform: [{ rotate: `${TURN}deg` }] }]}>
      <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={StyleSheet.absoluteFill}>
        <Circle cx={c} cy={c} r={c} fill={k.sindoor} />
        <Circle
          cx={c}
          cy={c}
          r={Number((c - RING).toFixed(2))}
          fill="none"
          stroke={k.marigold}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      </Svg>
      <Text
        style={[
          styles.words,
          { color: k.marigold, fontSize, lineHeight: fontSize * (lang === "hi" ? 1.2 : 1.05), maxWidth: s - 2 * RING - 10 },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  words: { fontFamily: FONTS.display, textAlign: "center" },
});
