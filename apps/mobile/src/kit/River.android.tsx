import { Canvas, Group, Path, Rect, Skia, type SkPath } from "@shopify/react-native-skia";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import {
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { sunPath, waveRows, type FlowBand } from "@/shared/app";
import { HORIZON, SUN_X, SWELL, Sun, W, r2 } from "~/kit/riverParts";
import { useTokens } from "~/theme/tokens";

/* The full river on Android, drawn as River.tsx draws it on iOS, on one Skia
   canvas. The SVG river is a view per wave line and per dash, each with its own
   animation; on Android that is some forty layers composited every frame. Here
   one frame clock runs on the UI thread, every wave and dash reads its place
   from it, and the GPU draws the water in a single pass. The JS thread does
   nothing after the first frame. The geometry, the paces and the swell are the
   same: each line slides left by one period over its own drift and round again,
   each dash shimmers 0.7 to 1 with a small sway, and the water's height follows
   the breath at the band's own amplitude. The sun stays an SVG, because it
   stands above the river's top and a canvas draws only inside its own box. */

type Line = { path: SkPath; shift: number; drift: number; stroke: number; opacity: number };
type Dash = { x: number; y: number; w: number; h: number; ms: number; delay: number; sway: number };

/** One wave line's polyline, in the canvas's own pixels: x stretched to the width, y as drawn. */
function linePath(points: string, scale: number): SkPath {
  const builder = Skia.PathBuilder.Make();
  points.split(" ").forEach((pair, i) => {
    const [x, y] = pair.split(",").map(Number);
    if (i === 0) builder.moveTo(r2(x * scale), y);
    else builder.lineTo(r2(x * scale), y);
  });
  return builder.detach();
}

function Wave({ line, clock, colour }: { line: Line; clock: SharedValue<number>; colour: string }) {
  const transform = useDerivedValue(() => {
    const p = (clock.value / (line.drift * 1000)) % 1;
    return [{ translateX: -line.shift * p }];
  });
  return (
    <Group transform={transform}>
      <Path path={line.path} style="stroke" strokeWidth={line.stroke} color={colour} opacity={line.opacity} />
    </Group>
  );
}

/** The dash's phase, 0 to 1 and back, eased at both turns; 0 until its delay has passed. */
function shimmer(t: number, ms: number, delay: number): number {
  "worklet";
  if (t < delay) return 0;
  const x = ((t - delay) / ms) % 2;
  const tri = x < 1 ? x : 2 - x;
  return 0.5 - 0.5 * Math.cos(Math.PI * tri);
}

function Glint({ dash, clock, colour, still }: { dash: Dash; clock: SharedValue<number>; colour: string; still: boolean }) {
  const opacity = useDerivedValue(() => (still ? 1 : 0.7 + 0.3 * shimmer(clock.value, dash.ms, dash.delay)));
  const transform = useDerivedValue(() => {
    const p = still ? 0.5 : shimmer(clock.value, dash.ms, dash.delay);
    return [{ translateX: still ? 0 : -dash.sway + 2 * dash.sway * p }];
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Rect x={dash.x} y={dash.y} width={dash.w} height={dash.h} color={colour} />
    </Group>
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
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const waterTop = HORIZON + 2;
  const waterH = Math.max(24, height - waterTop);
  const count = Math.min(16, Math.max(6, Math.round(waterH / 12.5)));
  const scale = width / W;
  const colour = night
    ? { waves: k.nightRiver.waves, sun: k.nightRiver.sun, path: k.nightRiver.path, horizon: k.nightRiver.waves }
    : { waves: k.teal, sun: k.sindoor, path: k.marigold, horizon: k.ink };
  const dim = night ? 0.6 : 1;

  // The geometry is worked out once per size, never per frame.
  const { lines, dashes } = useMemo(() => {
    if (width <= 0) return { lines: [] as Line[], dashes: [] as Dash[] };
    const rows = waveRows({ width: W, height: waterH, rows: count, top: 3 });
    const lines: Line[] = rows.map((row) => ({
      path: linePath(row.points, scale),
      shift: r2(row.period * scale),
      drift: row.drift,
      stroke: row.stroke,
      opacity: r2(row.opacity * dim),
    }));
    const dashes: Dash[] = sunPath(rows, { sunX: SUN_X * W, width: W }).map((d, i) => {
      const ms = (3 + (i % 3)) * 1000;
      return {
        x: r2(d.x * scale),
        y: d.y,
        w: r2(d.w * scale),
        h: d.h,
        ms,
        delay: (370 * i) % ms,
        sway: r2(0.5 + d.w * 0.08),
      };
    });
    return { lines, dashes };
  }, [width, waterH, count, scale, dim]);

  // One clock for the whole river, in ms, ticking on the UI thread while the river is on screen.
  const clock = useSharedValue(0);
  const frame = useFrameCallback((f) => {
    clock.value = f.timeSinceFirstFrame;
  }, false);
  useEffect(() => {
    frame.setActive(!still && width > 0);
    return () => frame.setActive(false);
  }, [still, width, frame]);

  const swell = SWELL[band ?? "usual"];
  const breath = useDerivedValue(() => [{ scaleY: breathe ? 1 - swell + 2 * swell * breathe.value : 1 }]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      style={{ height }}
    >
      <Sun fill={colour.sun} />
      <View style={[styles.abs, styles.horizon, { top: HORIZON, borderTopColor: colour.horizon }]} />
      {width > 0 ? (
        <Canvas style={[styles.abs, { left: 0, top: waterTop, width, height: waterH }]}>
          <Group transform={breath}>
            {lines.map((line, i) => (
              <Wave key={i} line={line} clock={clock} colour={colour.waves} />
            ))}
            {dashes.map((dash, i) => (
              <Glint key={i} dash={dash} clock={clock} colour={colour.path} still={still} />
            ))}
          </Group>
        </Canvas>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  horizon: { left: 0, right: 0, borderTopWidth: 1.5 },
});
