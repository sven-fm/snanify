import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PALETTE } from "@/shared/app";
import { TABS, type TabKey } from "~/i18n/copy";
import { t, useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

// Nav C: the bar stays day ink in both schemes, so its colours are fixed.
const BAR = PALETTE.day.ink;
const IDLE = PALETTE.night.ink2;
const ON = PALETTE.day.marigold;
const PRESSED = PALETTE.day.ink2;

function Icon({ name, color }: { name: TabKey; color: string }) {
  const line = { stroke: color, strokeWidth: 2, fill: "none" } as const;
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {name === "index" && (
        <>
          <Path {...line} d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <Circle {...line} cx={12} cy={7} r={3.2} />
        </>
      )}
      {name === "muhurat" && (
        <>
          <Rect {...line} x={3.5} y={5} width={17} height={15} />
          <Path {...line} d="M3.5 10h17M8 3v4M16 3v4" />
          <Circle {...line} cx={12} cy={15} r={1.6} />
        </>
      )}
      {name === "rivers" && <Path {...line} d="M6 3c3 4-3 7 0 11s-3 7 0 7M14 3c3 4-3 7 0 11s-3 7 0 7" />}
      {name === "patras" && (
        <>
          <Rect {...line} x={5} y={3} width={14} height={18} />
          <Path {...line} d="M8 8h8M8 12h8M8 16h5" />
        </>
      )}
    </Svg>
  );
}

function NavC({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const lang = useLang();
  const k = useTokens();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { height: 76 + insets.bottom, paddingBottom: 18 + insets.bottom, borderTopColor: k.ink2 }]}
    >
      {state.routes.map((route, i) => {
        const key = route.name as TabKey;
        const focused = state.index === i;
        const color = focused ? ON : IDLE;
        const onPress = () => {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            style={({ pressed }) => [styles.tab, pressed && { backgroundColor: PRESSED }]}
          >
            <Icon name={key} color={color} />
            <Text style={[styles.label, { color }]}>{t(TABS, lang)[key]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <NavC {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="muhurat" />
      <Tabs.Screen name="rivers" />
      <Tabs.Screen name="patras" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: BAR,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  tab: { flex: 1, alignItems: "center", gap: 3, minHeight: 44 },
  label: { fontFamily: FONTS.textBold, fontSize: 10.5, lineHeight: 16 },
});
