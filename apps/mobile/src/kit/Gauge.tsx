import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { flowContent, gaugeModel, ordinal, type Lang } from "@/shared/app";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The gauge: how the river is running, without numbers. Five fills, widths
   1 : 2 : 4 : 2 : 1, a dashed ink line at the middle for "usual", and the
   sindoor dot ringed in ink at the morning's percentile, with a ring that
   swells from it and fades so the eye goes to today. A quiet feed draws no
   dot. The model is gaugeModel, the words flowContent, both the site's own. */

/** A percentile as a share of the strip, rounded so the layout is stable. */
const pct = (f: number) => `${Number((f * 100).toFixed(2))}%`;

/** "Running full, 86th percentile" / "भरी धार, प्रतिशतक 86". Hindi puts the bare number after the noun. */
function gaugeLabel(percentile: number | null, lang: Lang): string {
  const words = flowContent[lang];
  const model = gaugeModel(percentile);
  if (model.band === null || model.dot === null) return words.stateMedian;
  const n = Math.round(model.dot * 100);
  return lang === "hi" ? `${words.state[model.band]}, प्रतिशतक ${n}` : `${words.state[model.band]}, ${ordinal(n, "en")} percentile`;
}

/** The pulse: scale 1 to 2.1 and opacity 0.55 to 0 across the first 70% of 1.6s, then rest. */
function PulseRing({ size, colour, paused }: { size: number; colour: string; paused: boolean }) {
  const reduced = useReducedMotion();
  const still = reduced || paused;
  const t = useSharedValue(0);

  useEffect(() => {
    if (still) {
      cancelAnimation(t);
      t.value = 0;
      return;
    }
    t.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: 1120, easing: Easing.bezier(0.2, 0.8, 0.3, 1) }),
        withTiming(1, { duration: 480 }),
      ),
      -1,
    );
  }, [still, t]);

  const style = useAnimatedStyle(() => ({
    opacity: still ? 0 : 0.55 * (1 - t.value),
    transform: [{ scale: 1 + 1.1 * t.value }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={size} height={size} viewBox="0 0 18 18">
        <Circle cx={9} cy={9} r={8} fill={colour} />
      </Svg>
    </Animated.View>
  );
}

/** `paused` stops the pulse while the screen is not in front, as the river does. */
export function Gauge({
  percentile,
  compact = false,
  paused = false,
}: {
  percentile: number | null;
  compact?: boolean;
  paused?: boolean;
}) {
  const k = useTokens();
  const lang = useLang();
  const model = gaugeModel(percentile);
  const words = flowContent[lang];
  const strip = compact ? 9 : 14;
  const dot = compact ? 14 : 18;
  const tick = strip + 12;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={gaugeLabel(percentile, lang)}>
      <View style={{ height: strip }}>
        <View style={[styles.strip, { height: strip, borderColor: k.ink }]}>
          {model.segments.map((s, i) => (
            <View key={s.band} style={{ flexGrow: Math.round((s.to - s.from) * 10), backgroundColor: k.gauge[i] }} />
          ))}
        </View>
        <Svg width={2} height={tick} style={[styles.mid, { top: -6 }]}>
          <Line x1={1} y1={0} x2={1} y2={tick} stroke={k.ink} strokeWidth={1.5} strokeDasharray="3 2" />
        </Svg>
        {model.dot !== null ? (
          <View
            testID="gauge-dot"
            pointerEvents="none"
            style={[
              styles.dot,
              { left: pct(model.dot), width: dot, height: dot, marginLeft: -dot / 2, top: (strip - dot) / 2 },
            ]}
          >
            <PulseRing size={dot} colour={k.sindoor} paused={paused} />
            <Svg width={dot} height={dot} viewBox="0 0 18 18">
              <Circle cx={9} cy={9} r={8} fill={k.sindoor} stroke={k.ink} strokeWidth={2} />
            </Svg>
          </View>
        ) : null}
      </View>
      {compact ? null : (
        <View style={styles.words}>
          <Text style={[styles.word, { color: k.ink2, textAlign: "left" }]}>{words.word.slack}</Text>
          <Text style={[styles.word, { color: k.ink2, textAlign: "center" }]}>{words.word.usual}</Text>
          <Text style={[styles.word, { color: k.ink2, textAlign: "right" }]}>{words.word.spate}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: "row", borderWidth: 1.5 },
  mid: { position: "absolute", left: "50%", marginLeft: -1 },
  dot: { position: "absolute" },
  words: { flexDirection: "row", marginTop: 6 },
  word: { flex: 1, fontFamily: FONTS.text, fontSize: 11, lineHeight: 15 },
});
