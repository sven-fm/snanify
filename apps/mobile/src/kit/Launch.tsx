import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, G, Rect } from "react-native-svg";
import { useTokens } from "~/theme/tokens";

/* The launch: `dip`. The splash is the mark; this takes over from it at the
   same size and place, and the mark takes its snan. The sun goes under the
   horizon and comes up again while the three lines of water ripple, then the
   paper lifts off the app. Once per cold start, about a second and a half;
   under reduced motion it lifts at once. The geometry is brand/logo/mark-*.svg,
   in its own 48-unit square. */

/** The splash draws the mark this wide (app.json, expo-splash-screen imageWidth). */
const SIZE = 160;
/** The horizon line's top, in the mark's units. */
const HORIZON = 24.6;
/** How far the sun goes under, in units: its radius and a little more. */
const DIP = 9.4;

const DOWN = 420;
const UP = 480;
const HOLD = 220;
const LIFT = 260;
/** Before the dip, so the eye has found the mark. */
const LEAD = 140;

/** The three lines of water: x, y, width, height in units. */
const WATER = [
  [8, 29, 32, 1.8],
  [5, 33.4, 38, 2],
  [2, 38, 44, 2.2],
] as const;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

function Line({ index, t }: { index: number; t: SharedValue<number> }) {
  const k = useTokens();
  const [x, y, w, h] = WATER[index];
  // Each line draws in from its middle as the sun goes under and back out as it rises,
  // a beat behind the line above it.
  const props = useAnimatedProps(() => {
    const lag = index * 0.12;
    const p = Math.min(Math.max((t.value - lag) / (1 - lag), 0), 1);
    const squeeze = 1 - 0.32 * Math.sin(Math.PI * p);
    const width = w * squeeze;
    return { x: x + (w - width) / 2, width };
  });
  return <AnimatedRect y={y} height={h} fill={k.teal} animatedProps={props} />;
}

export function Launch({ onShown, onDone }: { onShown: () => void; onDone: () => void }) {
  const k = useTokens();
  const still = useReducedMotion();
  /** 0 to 1 and back: how far the sun is under. */
  const dip = useSharedValue(0);
  const lift = useSharedValue(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (still) {
      setDone(true);
      onDone();
      return;
    }
    dip.value = withDelay(
      LEAD,
      withSequence(
        withTiming(1, { duration: DOWN, easing: Easing.in(Easing.quad) }),
        withTiming(0, { duration: UP, easing: Easing.out(Easing.cubic) }),
      ),
    );
    lift.value = withDelay(
      LEAD + DOWN + UP + HOLD,
      withTiming(0, { duration: LIFT, easing: Easing.bezier(0.2, 0.8, 0.3, 1) }, (finished) => {
        if (finished) runOnJS(setDone)(true);
      }),
    );
  }, [still, dip, lift, onDone]);

  useEffect(() => {
    if (done && !still) onDone();
  }, [done, still, onDone]);

  const sun = useAnimatedProps(() => ({ cy: HORIZON + DIP * dip.value }));
  const veil = useAnimatedStyle(() => ({ opacity: lift.value }));
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.06 * (1 - lift.value) }] }));

  if (done) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil, { backgroundColor: k.paper }, veil]}>
      <Animated.View style={mark} onLayout={onShown}>
        <Svg width={SIZE} height={SIZE} viewBox="0 0 48 48">
          <Defs>
            <ClipPath id="launch-disc">
              <Circle cx={24} cy={24} r={20} />
            </ClipPath>
            <ClipPath id="launch-sky">
              <Rect x={0} y={0} width={48} height={HORIZON} />
            </ClipPath>
          </Defs>
          <Circle cx={24} cy={24} r={21.6} fill={k.paper} stroke={k.ink} strokeWidth={2.4} />
          <G clipPath="url(#launch-disc)">
            <G clipPath="url(#launch-sky)">
              <AnimatedCircle cx={24} r={8.6} fill={k.sindoor} animatedProps={sun} />
            </G>
            <Rect x={0} y={HORIZON} width={48} height={1.4} fill={k.ink} />
            {WATER.map((_, i) => (
              <Line key={i} index={i} t={dip} />
            ))}
          </G>
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  veil: { alignItems: "center", justifyContent: "center", zIndex: 10 },
});
