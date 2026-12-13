import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { Text } from "~/kit/Text";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { PALETTE } from "@/shared/app";
import { TABS, type TabKey } from "~/i18n/copy";
import { t, useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* Nav C: the bar stays day ink in both schemes, so its colours are fixed. The
   tab in hand sits on a marigold block, a press face with day ink on it, and the
   block settles across to the next tab (240ms on the settle curve). The bar
   sits low: its foot is the home indicator's own inset. */
const BAR = PALETTE.day.ink;
const IDLE = PALETTE.night.ink2;
const BLOCK = PALETTE.day.marigold;
const ON_BLOCK = PALETTE.day.ink;
const PRESSED = PALETTE.day.ink2;
const SETTLE = Easing.bezier(0.2, 0.8, 0.3, 1);
/** The block's inset from its tab's edges. */
const INSET = 4;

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

/** How far the labels sit into the bottom inset. The iPhone's home indicator is a thin line, so
 *  they sink 10 into it; Android's three-button bar is a solid 48 dp band over the app, and
 *  10 there cut the labels in half, so on Android they clear it. */
const SINK = Platform.OS === "android" ? 0 : 10;

function NavC({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const lang = useLang();
  const k = useTokens();
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const tab = width / Math.max(state.routes.length, 1);
  const x = useSharedValue(0);

  useEffect(() => {
    const to = state.index * tab;
    x.value = still || width === 0 ? to : withTiming(to, { duration: 240, easing: SETTLE });
  }, [state.index, tab, width, still, x]);

  const block = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom - SINK, 6), borderTopColor: k.ink2 }]}
    >
      <View style={styles.row} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
        {width > 0 ? <Animated.View pointerEvents="none" style={[styles.block, { width: tab - 2 * INSET }, block]} /> : null}
        {state.routes.map((route, i) => {
          const key = route.name as TabKey;
          const focused = state.index === i;
          const color = focused ? ON_BLOCK : IDLE;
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
              style={({ pressed }) => [styles.tab, pressed && !focused && { backgroundColor: PRESSED }]}
            >
              <Icon name={key} color={color} />
              <Text style={[styles.label, { color }]}>{t(TABS, lang)[key]}</Text>
            </Pressable>
          );
        })}
      </View>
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
  bar: { backgroundColor: BAR, borderTopWidth: 1, paddingTop: 6, paddingHorizontal: 6 },
  row: { flexDirection: "row" },
  block: { position: "absolute", top: 0, bottom: 0, left: INSET, backgroundColor: BLOCK },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2, minHeight: 52, paddingVertical: 4 },
  label: { fontFamily: FONTS.textBold, fontSize: 11, lineHeight: 16 },
});
