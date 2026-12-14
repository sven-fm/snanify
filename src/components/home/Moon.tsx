/* The moon's phase, flat (apps/mobile/src/panchang/Moon.tsx): the lit part in
   the lighter of ink and paper, the shadow in the darker, an ink ring round
   the disc. By day the light is paper and the shadow ink; at night the two
   trade places, which the `dark` class does here, so a thin crescent stays a
   thin bright crescent on a dark disc. Waxing lights the right limb, waning
   the left. The terminator is half an ellipse whose width follows the lit
   fraction. Every coordinate is fixed to two places. */

const R = 50;
const C = 50;

/** The lit part as a path in a 100 x 100 box, or null when the disc is all shadow or all light. */
export function litPath(illumination: number, waxing: boolean): string | null {
  const f = Math.min(1, Math.max(0, illumination));
  if (f < 0.01 || f > 0.99) return null;
  const rx = (R * Math.abs(1 - 2 * f)).toFixed(2);
  const top = `${C.toFixed(2)} ${(C - R).toFixed(2)}`;
  const bottom = `${C.toFixed(2)} ${(C + R).toFixed(2)}`;
  const limb = waxing ? 1 : 0;
  const crescent = f < 0.5;
  const terminator = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M ${top} A ${R.toFixed(2)} ${R.toFixed(2)} 0 0 ${limb} ${bottom} A ${rx} ${R.toFixed(2)} 0 0 ${terminator} ${top} Z`;
}

const LIGHT = "fill-paper dark:fill-ink";
const SHADOW = "fill-ink dark:fill-paper";

export function Moon({ illumination, waxing, size = 30 }: { illumination: number; waxing: boolean; size?: number }) {
  const full = illumination > 0.99;
  const lit = litPath(illumination, waxing);
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="-2 -2 104 104" className="shrink-0">
      <circle cx={C} cy={C} r={R} className={full ? LIGHT : SHADOW} />
      {lit ? <path d={lit} className={LIGHT} /> : null}
      <circle cx={C} cy={C} r={R} fill="none" className="stroke-ink" strokeWidth={4} />
    </svg>
  );
}
