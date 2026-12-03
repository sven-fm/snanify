import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { useTokens } from "~/theme/tokens";

/** The cog: eight square teeth round a ring, the hub filled. */
export function Gear({ color }: { color: string }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (r: number) => `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(7.2)}L${p(10.4)}`;
  }).join("");
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d={teeth} stroke={color} strokeWidth={3} fill="none" />
      <Circle cx={12} cy={12} r={6} stroke={color} strokeWidth={2} fill="none" />
      <Circle cx={12} cy={12} r={2.2} fill={color} />
    </Svg>
  );
}

/** The way into the settings, at the top right of a tab: 44 points, a tint under the thumb. */
export function SettingsCog() {
  const k = useTokens();
  const lang = useLang();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={SNAN[lang].tab.settings}
      onPress={() => router.push("/settings")}
      style={({ pressed }) => [styles.gear, pressed && { backgroundColor: k.paper2 }]}
    >
      <Gear color={k.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gear: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: -10 },
});
