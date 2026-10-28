import { useEffect, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Path, Polyline } from "react-native-svg";
import { horizonSun, sunPath, waveRows, type FlowBand } from "@/shared/app";
import { useTokens } from "~/theme/tokens";

/* The full river: a thin ink horizon, the sindoor sun sitting on it and cut by
   it, teal waves bunching toward the horizon, each line drifting sideways by
   one period at its own pace, and the sun's path in marigold, broken into
   dashes that shimmer. `night` is the stillness's river. `breathe` is the
   breath's phase, 0 out to 1 in, driven by the sitting's clock; the waves'
   vertical scale follows it at the band's own amplitude. The geometry is the
   site's (waveRows, sunPath, horizonSun), drawn in a 390 wide box and
   stretched to the width. Every computed coordinate is rounded. */

const W = 390;
const HORIZON = 6;
const SUN_X = 0.8;
const SUN_R = 24;

const r2 = (n: number) => Number(n.toFixed(2));

/** How far the river swells on the breath, as the site's sitting has it: a thin river barely, one in spate most. */
const SWELL: Record<FlowBand, number> = { slack: 0.1, low: 0.15, usual: 0.2, full: 0.25, spate: 0.3 };

function Sun({ fill }: { fill: string }) {
  const above = r2(1.35 * SUN_R);
  const s = horizonSun({ cx: SUN_R, horizonY: above, r: SUN_R });
  const dy = s.clipBelow - s.cy;
  const dx = Math.sqrt(s.r * s.r - dy * dy);
  const d = `M${r2(s.cx - dx)} ${r2(s.clipBelow)}A${s.r} ${s.r} 0 1 1 ${r2(s.cx + dx)} ${r2(s.clipBelow)}Z`;
  return (
    <Svg
      width={2 * SUN_R}
      height={above}
      viewBox={`0 0 ${2 * SUN_R} ${above}`}
      style={[styles.abs, { left: `${SUN_X * 100}%`, marginLeft: -SUN_R, top: r2(HORIZON - above) }]}
    >
      <Path d={d} fill={fill} />
    </Svg>
  );
}

/** One wave line, twice the width, sliding left by one period and round again. */
function Wave({
  points,
  period,
  drift,
  stroke,
  width,
  opacity,
  colour,
  scale,
  height,
}: {
  points: string;
  period: number;
  drift: number;
  stroke: number;
  width: number;
  opacity: number;
  colour: string;
  scale: number;
  height: number;
}) {
  const still = useReducedMotion();
  const x = useSharedValue(0);
  const shift = r2(period * scale);

  useEffect(() => {
    if (still) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-shift, { duration: drift * 1000, easing: Easing.linear }), -1, false);
  }, [still, shift, drift, x]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Animated.View style={[styles.abs, { left: 0, top: 0, width: 2 * width, height }, style]}>
      <Svg width={2 * width} height={height} viewBox={`0 0 ${2 * W} ${height}`} preserveAspectRatio="none">
        <Polyline points={points} fill="none" stroke={colour} strokeWidth={stroke} opacity={opacity} />
      </Svg>
    </Animated.View>
  );
}

/** One dash of the sun's path, shimmering in place: opacity 0.7 to 1 and a small sideways sway. */
function Glint({ x, y, w, h, i, colour, scale }: { x: number; y: number; w: number; h: number; i: number; colour: string; scale: number }) {
  const still = useReducedMotion();
  const t = useSharedValue(0);
  const ms = (3 + (i % 3)) * 1000;
  const from = r2(-0.5 - w * 0.08);
  const to = r2(0.5 + w * 0.08);

  useEffect(() => {
    if (still) return;
    t.value = withDelay((370 * i) % ms, withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.ease) }), -1, true));
  }, [still, i, ms, t]);

  const style = useAnimatedStyle(() => ({
    opacity: still ? 1 : 0.7 + 0.3 * t.value,
    transform: [{ translateX: still ? 0 : from + (to - from) * t.value }],
  }));

  return (
    <Animated.View
      style={[styles.abs, { left: r2(x * scale), top: y, width: r2(w * scale), height: h, backgroundColor: colour }, style]}
    />
  );
}

export function River({
  height,
  band,
  night = false,
  breathe,
}: {
  height: number;
  /** The morning's band: how far the waves swell on the breath. */
  band?: FlowBand;
  night?: boolean;
  /** The breath's phase, 0 (out) to 1 (in). */
  breathe?: SharedValue<number>;
}) {
  const k = useTokens();
  const [width, setWidth] = useState(0);
  const waterTop = HORIZON + 2;
  const waterH = Math.max(24, height - waterTop);
  const count = Math.min(16, Math.max(6, Math.round(waterH / 12.5)));
  const rows = waveRows({ width: W, height: waterH, rows: count, top: 3 });
  const dashes = sunPath(rows, { sunX: SUN_X * W, width: W });
  const scale = width / W;
  const colour = night
    ? { waves: k.nightRiver.waves, sun: k.nightRiver.sun, path: k.nightRiver.path, horizon: k.nightRiver.waves }
    : { waves: k.teal, sun: k.sindoor, path: k.marigold, horizon: k.ink };
  const dim = night ? 0.6 : 1;

  const swell = SWELL[band ?? "usual"];
  const breath = useAnimatedStyle(() => ({
    transform: [{ scaleY: breathe ? 1 - swell + 2 * swell * breathe.value : 1 }],
  }));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={{ height }}
    >
      <Sun fill={colour.sun} />
      <View style={[styles.abs, styles.horizon, { top: HORIZON, borderTopColor: colour.horizon }]} />
      <View style={[styles.abs, styles.water, { top: waterTop, height: waterH }]}>
        {width > 0 ? (
          <Animated.View style={[StyleSheet.absoluteFill, styles.breathe, breath]}>
            {rows.map((row, i) => (
              <Wave
                key={i}
                points={row.points}
                period={row.period}
                drift={row.drift}
                stroke={row.stroke}
                opacity={r2(row.opacity * dim)}
                colour={colour.waves}
                width={width}
                scale={scale}
                height={waterH}
              />
            ))}
            {dashes.map((d, i) => (
              <Glint key={i} {...d} i={i} colour={colour.path} scale={scale} />
            ))}
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  horizon: { left: 0, right: 0, borderTopWidth: 1.5 },
  water: { left: 0, right: 0, overflow: "hidden" },
  breathe: { transformOrigin: "50% 0%" },
});
