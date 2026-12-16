import { StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { horizonSun, type FlowBand } from "@/shared/app";

/* What both rivers share: the box, the sun and the swell. River.tsx draws the
   water in SVG views (iOS and the web); River.android.tsx draws it on one Skia
   canvas. */

export const W = 390;
export const HORIZON = 6;
export const SUN_X = 0.8;
export const SUN_R = 24;

export const r2 = (n: number) => Number(n.toFixed(2));

/** How far the river swells on the breath, as the site's sitting has it: a very low river barely, a very high one most. */
export const SWELL: Record<FlowBand, number> = { slack: 0.1, low: 0.15, usual: 0.2, full: 0.25, spate: 0.3 };

export function Sun({ fill }: { fill: string }) {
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

const styles = StyleSheet.create({ abs: { position: "absolute" } });
