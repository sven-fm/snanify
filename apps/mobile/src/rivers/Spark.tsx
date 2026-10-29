import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Text } from "~/kit/Text";
import Svg, { Circle, Polyline } from "react-native-svg";
import { shortDate } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The river's last days as one teal line, today's dot in sindoor, the first and
   last dates under it. The series is the feed's own modelled daily values; the
   line is drawn from the lowest to the highest of them. */

export type SparkPoint = { x: number; y: number };

const PAD = 5;

/** The series as points in a w by h box, oldest at the left, rounded so the layout is stable. */
export function sparkPoints(series: { cumecs: number }[], w: number, h: number): SparkPoint[] {
  if (series.length === 0) return [];
  const values = series.map((s) => s.cumecs);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo;
  const r2 = (n: number) => Number(n.toFixed(2));
  return series.map((s, i) => ({
    x: r2(series.length === 1 ? w - PAD : PAD + (i * (w - 2 * PAD)) / (series.length - 1)),
    // Higher flow sits higher; a flat series runs through the middle.
    y: r2(span === 0 ? h / 2 : PAD + ((hi - s.cumecs) * (h - 2 * PAD)) / span),
  }));
}

export function Spark({ series, height = 46 }: { series: { date: string; cumecs: number }[]; height?: number }) {
  const k = useTokens();
  const lang = useLang();
  const [width, setWidth] = useState(0);
  if (series.length < 2) return null;
  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));
  const pts = width > 0 ? sparkPoints(series, width, height) : [];
  const last = pts[pts.length - 1];
  const first = series[0].date;
  const end = series[series.length - 1].date;

  return (
    <View onLayout={onLayout}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={width || 1} height={height}>
        {pts.length > 0 ? (
          <>
            <Polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} stroke={k.teal} strokeWidth={2} fill="none" />
            <Circle testID="spark-today" cx={last.x} cy={last.y} r={3.5} fill={k.sindoor} />
          </>
        ) : null}
        </Svg>
      </View>
      <View style={styles.dates}>
        <Text style={[styles.date, { color: k.ink2 }]}>{shortDate(first, lang)}</Text>
        <Text style={[styles.date, { color: k.ink2 }]}>{shortDate(end, lang)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dates: { flexDirection: "row", justifyContent: "space-between", marginTop: 2 },
  date: { fontFamily: FONTS.text, fontSize: 11, lineHeight: 15 },
});
