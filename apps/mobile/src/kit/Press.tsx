import * as Haptics from "expo-haptics";
import { touch } from "~/kit/touch";
import { useEffect, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The press: every primary action is the top of a solid ink box. Its walls are
   one-point ink steps, drawn as offset rects because a native shadow blurs.
   Under the thumb it sinks the depth of its walls in 70ms and the walls go;
   it rises back in 120ms. A chosen choice is already down: under the thumb it
   gives the same tick and goes one point further, so it still answers the
   touch. One press per screen; setup's choices are the one exception. See
   DESIGNSYSTEM.md, "The press". */

const SINK_DOWN = 70;
const SINK_UP = 120;
/** How far a chosen choice goes under the thumb, past its own depth. */
const NUDGE = 1;
/** White type on the sindoor face, the same in both schemes. */
const ON_SINDOOR = "#ffffff";
const DEVANAGARI = /[\u0900-\u097F]/;

export type PressVariant = "primary" | "share" | "choice";

export function Press({
  label,
  onPress,
  variant = "primary",
  chosen = false,
  icon,
  leadingIcon,
  disabled = false,
  children,
}: {
  /** The accessible name, and the face's text unless `children` draws the face. */
  label: string;
  onPress: () => void;
  variant?: PressVariant;
  /** A choice that stays sunk with a sindoor face. */
  chosen?: boolean;
  /** Drawn at the right, in place of the primary's arrow. */
  icon?: ReactNode;
  /** Drawn at the left, before the label. */
  leadingIcon?: ReactNode;
  disabled?: boolean;
  /** A face of its own, flush to the walls (a choice with a picture), given the ink it sits in. */
  children?: (ink: string) => ReactNode;
}) {
  const k = useTokens();
  const still = useReducedMotion();
  const choice = variant === "choice";
  const depth = choice ? 3 : 6;
  const held = choice && chosen;
  const sunk = useSharedValue(held ? 1 : 0);
  const nudge = useSharedValue(0);

  const move = (to: number, ms: number) => {
    sunk.value = withTiming(to, { duration: still ? 0 : ms, easing: Easing.out(Easing.quad) });
  };
  const nudgeTo = (to: number, ms: number) => {
    nudge.value = withTiming(to, { duration: still ? 0 : ms, easing: Easing.out(Easing.quad) });
  };

  // A choice follows `chosen`: the one picked sinks and stays, the one left rises.
  useEffect(() => {
    sunk.value = withTiming(held ? 1 : 0, {
      duration: still ? 0 : held ? SINK_DOWN : SINK_UP,
      easing: Easing.out(Easing.quad),
    });
  }, [held, still, sunk]);

  const faceStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: sunk.value * depth + nudge.value * NUDGE },
      { translateY: sunk.value * depth + nudge.value * NUDGE },
    ],
  }));
  const wallStyle = useAnimatedStyle(() => ({ opacity: 1 - sunk.value }));

  const face = held || variant === "primary" ? k.sindoor : variant === "share" ? k.marigold : k.paper;
  const ink = held || variant === "primary" ? ON_SINDOOR : variant === "share" ? k.onMarigold : k.ink;
  // Devanagari needs its own leading, whichever edition the label sits in.
  const deva = DEVANAGARI.test(label);
  const trailing = icon ?? (variant === "primary" ? <Text style={[styles.label, { color: ink }]}>→</Text> : null);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: choice ? chosen : undefined }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        if (held) nudgeTo(1, SINK_DOWN);
        else move(1, SINK_DOWN);
        touch(Haptics.ImpactFeedbackStyle.Light);
      }}
      onPressOut={() => {
        nudgeTo(0, SINK_UP);
        move(held ? 1 : 0, SINK_UP);
      }}
      style={[styles.root, disabled && styles.disabled]}
    >
      <Animated.View testID="press-walls" pointerEvents="none" style={[StyleSheet.absoluteFill, wallStyle]}>
        {Array.from({ length: depth }, (_, i) => (
          <View
            key={i}
            style={[styles.wall, { top: i + 1, left: i + 1, right: -(i + 1), bottom: -(i + 1), backgroundColor: k.wall }]}
          />
        ))}
      </Animated.View>
      <Animated.View
        testID="press-face"
        style={[
          styles.face,
          children ? styles.faceFlush : choice ? styles.faceChoice : styles.facePrimary,
          leadingIcon && !trailing ? styles.faceLead : null,
          { backgroundColor: face, borderColor: k.ink },
          faceStyle,
        ]}
      >
        {children ? (
          children(ink)
        ) : (
          <>
            {leadingIcon ? <View style={styles.trailing}>{leadingIcon}</View> : null}
            <Text style={[styles.label, { color: ink }, choice && styles.labelChoice, deva && styles.labelDeva]}>{label}</Text>
            {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { position: "relative", alignSelf: "stretch" },
  disabled: { opacity: 0.6 },
  wall: { position: "absolute" },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 2,
  },
  faceLead: { justifyContent: "flex-start" },
  faceFlush: { alignItems: "stretch", justifyContent: "flex-start", gap: 0 },
  facePrimary: { minHeight: 56, paddingVertical: 14, paddingHorizontal: 16 },
  faceChoice: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 14 },
  label: { flexShrink: 1, fontFamily: FONTS.textBold, fontSize: 16, lineHeight: 21 },
  labelChoice: { fontSize: 15, lineHeight: 20 },
  labelDeva: { lineHeight: 26 },
  trailing: { flexShrink: 0 },
});
