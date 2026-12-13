import { useColorScheme } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useTokens } from "~/theme/tokens";

/* The moon's phase, flat: the lit part in the lighter of ink and paper, the
   shadow in the darker, an ink ring round the disc. By day the light is paper
   and the shadow ink; at night the two trade places, so a thin crescent stays
   a thin bright crescent on a dark disc. Waxing lights the right limb, waning the left, as the
   moon stands from the northern sky. The terminator is half an ellipse whose
   width follows the lit fraction: a crescent's bows toward the lit limb, a
   gibbous moon's away from it. */

const R = 50;
const C = 50;

/** The lit part as a path in a 100 x 100 box, or null when the disc is all shadow or all light. */
export function litPath(illumination: number, waxing: boolean): string | null {
  const f = Math.min(1, Math.max(0, illumination));
  if (f < 0.01 || f > 0.99) return null;
  const rx = (R * Math.abs(1 - 2 * f)).toFixed(2);
  const top = `${C.toFixed(2)} ${(C - R).toFixed(2)}`;
  const bottom = `${C.toFixed(2)} ${(C + R).toFixed(2)}`;
  // The lit limb, top to bottom: clockwise round the right when waxing, round the left when waning.
  const limb = waxing ? 1 : 0;
  // The terminator, bottom to top: a crescent bows toward the lit limb, a gibbous moon away from it.
  const crescent = f < 0.5;
  const terminator = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M ${top} A ${R.toFixed(2)} ${R.toFixed(2)} 0 0 ${limb} ${bottom} A ${rx} ${R.toFixed(2)} 0 0 ${terminator} ${top} Z`;
}

export function Moon({ illumination, waxing, size = 32 }: { illumination: number; waxing: boolean; size?: number }) {
  const k = useTokens();
  const night = useColorScheme() === "dark";
  const light = night ? k.ink : k.paper;
  const shadow = night ? k.paper : k.ink;
  const full = illumination > 0.99;
  const lit = litPath(illumination, waxing);
  return (
    <Svg width={size} height={size} viewBox="-2 -2 104 104" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={C} cy={C} r={R} fill={full ? light : shadow} />
      {lit ? <Path d={lit} fill={light} /> : null}
      <Circle cx={C} cy={C} r={R} fill="none" stroke={k.ink} strokeWidth={4} />
    </Svg>
  );
}
