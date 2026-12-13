import * as Haptics from "expo-haptics";
import { touch } from "~/kit/touch";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Text, withLeading } from "~/kit/Text";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { BREATH, breathCount } from "@/shared/app";
import { sittingCopy } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The breath, 45s. "Breathe in" and "Breathe out" over the river, in capitals,
   Out in teal, and under them the seconds of that half, 4..1 in and 6..1 out,
   each number fading away across its second (`count`). The river's swell
   (`breathe`) reads the same clock: rises over BREATH.in, falls over BREATH.out.
   The hand feels the shape of it (`breathTouch`): a tick on each second of the
   rise, soft and then lighter, a firmer one at the top as the fall begins, and
   two fading ticks down the fall, so the breath can be kept with closed eyes. */

const CYCLE = BREATH.in + BREATH.out;
/** True on the second a rise or a fall begins. */
export function isTurn(into: number): boolean {
  const at = ((into % CYCLE) + CYCLE) % CYCLE;
  return at === 0 || at === BREATH.in;
}

/**
 * What the hand feels on the second `into`: the rise ticks every second and
 * firms, the top is the firmest, the fall ticks every other second and fades.
 */
export function breathTouch(into: number): Haptics.ImpactFeedbackStyle | null {
  const at = ((into % CYCLE) + CYCLE) % CYCLE;
  if (at < BREATH.in) return at < BREATH.in / 2 ? Haptics.ImpactFeedbackStyle.Soft : Haptics.ImpactFeedbackStyle.Light;
  const down = at - BREATH.in;
  if (down === 0) return Haptics.ImpactFeedbackStyle.Medium;
  if (down % 2 !== 0) return null;
  return down < BREATH.out / 2 + 1 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft;
}

const SETTLE = { duration: 240, easing: Easing.bezier(0.2, 0.8, 0.3, 1) };

/** The breath's phase at `into` seconds, 0 (out) to 1 (in), eased at both turns. */
export function breatheAt(into: number): number {
  const at = ((into % CYCLE) + CYCLE) % CYCLE;
  const x = at < BREATH.in ? at / BREATH.in : 1 - (at - BREATH.in) / BREATH.out;
  return Number((0.5 - 0.5 * Math.cos(Math.PI * x)).toFixed(4));
}

/**
 * The river's breathe value, scrubbed by the sitting's clock: on each tick it
 * runs from where the breath is to where it will be a second later.
 */
export function useBreathe(into: number, on: boolean): SharedValue<number> {
  const still = useReducedMotion();
  const v = useSharedValue(0.5);
  useEffect(() => {
    if (!on || still) {
      v.value = 0.5;
      return;
    }
    v.value = withSequence(
      withTiming(breatheAt(into), { duration: 0 }),
      withTiming(breatheAt(into + 1), { duration: 1000, easing: Easing.linear }),
    );
  }, [into, on, still, v]);
  return v;
}

export function Breath({ into }: { into: number }) {
  const k = useTokens();
  const lang = useLang();
  const copy = sittingCopy(lang).breath;
  const still = useReducedMotion();
  const { rising, n } = breathCount(into);
  const inOpacity = useSharedValue(rising ? 1 : 0);
  const count = useSharedValue(1);

  // Once per second: the clock moves `into` a whole second at a time, so a re-render never ticks twice.
  useEffect(() => {
    const tick = breathTouch(into);
    if (tick) touch(tick);
  }, [into]);

  useEffect(() => {
    inOpacity.value = withTiming(rising ? 1 : 0, still ? { duration: 0 } : SETTLE);
  }, [rising, still, inOpacity]);

  // `count`: full at the start of its second, gone at the end, eased so it reads for most of it.
  useEffect(() => {
    count.value = 1;
    if (!still) count.value = withTiming(0, { duration: 1000, easing: Easing.in(Easing.quad) });
  }, [into, still, count]);

  const inStyle = useAnimatedStyle(() => ({ opacity: inOpacity.value }));
  const outStyle = useAnimatedStyle(() => ({ opacity: 1 - inOpacity.value }));
  const countStyle = useAnimatedStyle(() => ({ opacity: count.value }));

  const hi = lang === "hi";
  const size = 42;
  const head = withLeading([
    styles.head,
    hi ? { fontSize: size, lineHeight: size * 1.22 } : { fontSize: size, lineHeight: size * 0.95, letterSpacing: -0.01 * size, textTransform: "uppercase" as const },
  ]);

  return (
    <View style={styles.root}>
      <View style={{ height: hi ? size * 1.3 : size }}>
        <Animated.Text aria-hidden={!rising} style={[head, styles.layer, { color: k.ink }, inStyle]}>
          {copy.in}
        </Animated.Text>
        <Animated.Text aria-hidden={rising} style={[head, styles.layer, { color: k.teal }, outStyle]}>
          {copy.out}
        </Animated.Text>
      </View>
      <Animated.View style={countStyle}>
        <Text
          aria-hidden
          style={[styles.count, { color: rising ? k.ink2 : k.teal }]}
        >
          {n}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "stretch" },
  head: { fontFamily: FONTS.display, textAlign: "center" },
  layer: { position: "absolute", left: 0, right: 0, top: 0 },
  count: { fontFamily: FONTS.display, fontSize: 42, lineHeight: 46, textAlign: "center", marginTop: 16, fontVariant: ["tabular-nums"] },
});
