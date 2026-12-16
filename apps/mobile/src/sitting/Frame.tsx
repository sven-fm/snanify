import { useEffect, useRef, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { LIMB_ORDER, SITTING, STILLNESS_INK, partNumber, progress, type Lang, type Phase, type SittingState } from "@/shared/app";
import { sittingCopy } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* What every part of the sitting shares: the story bar across the top with the
   part's name under it, the small cross in the corner, Next at the foot of the
   parts that may be left early, and `pull`, the stepped entrance of a part. In
   the stillness they take its own dim tones, because the day's ink vanishes on
   the dark ground. */

/** The clock's beat: a timed part's segment glides one beat ahead, in step with it. */
const BEAT_MS = 1000;

/** One segment's ink. A timed part glides at its own steady pace toward the next
 *  beat, so the bar runs smooth between the one-second ticks; a jump (Next, a new
 *  part) lands at once; the hold follows the thumb with the same glide. */
function Fill({ fill, perBeat, color }: { fill: number; perBeat: number; color: string }) {
  const still = useReducedMotion();
  const width = useSharedValue(fill);
  useEffect(() => {
    if (still || fill >= 1) {
      width.value = fill;
      return;
    }
    const target = perBeat > 0 ? Math.min(1, fill + perBeat) : fill;
    // A segment that went back (a new sitting, a hold let go early) starts from where it now is.
    if (fill < width.value - perBeat - 0.001) width.value = fill;
    width.value = withTiming(target, { duration: BEAT_MS, easing: Easing.linear });
  }, [fill, perBeat, still, width]);
  const style = useAnimatedStyle(() => ({ width: `${(width.value * 100).toFixed(2)}%` as `${number}%` }));
  return <Animated.View style={[{ height: "100%", backgroundColor: color }, style]} />;
}

/** Five segments for the five parts, filling left to right. The hold fills with the thumb. */
export function StoryBar({ state, dark }: { state: SittingState; dark: boolean }) {
  const k = useTokens();
  const lang = useLang();
  const fills = progress(state);
  const n = partNumber(state.phase);
  const label = sittingCopy(lang).partOf.replace("{n}", String(n)).replace("{total}", String(LIMB_ORDER.length));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: LIMB_ORDER.length, now: n }}
      style={styles.bar}
    >
      {LIMB_ORDER.map((limb, i) => (
        <View key={limb} style={[styles.segment, { backgroundColor: dark ? STILLNESS_INK.track : k.rule }]}>
          <Fill
            fill={fills[i]}
            perBeat={limb !== "hold" && i === n - 1 ? 1 / SITTING[limb] : 0}
            color={dark ? STILLNESS_INK.dim : k.ink}
          />
        </View>
      ))}
    </View>
  );
}

/** The heading over each part, in the small voice. */
export function partLabel(phase: Phase, lang: Lang): string {
  const t = sittingCopy(lang);
  switch (phase) {
    case "reading":
      return t.reading.label;
    case "breath":
      return t.breath.label;
    case "hold":
      return t.vow.label;
    case "stillness":
      return t.stillness.label;
    default:
      return t.mark.label;
  }
}

/** The small square cross that leaves the sitting. */
export function Cross({ onPress, dark }: { onPress: () => void; dark: boolean }) {
  const k = useTokens();
  const lang = useLang();
  const label = sittingCopy(lang).leave;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.cross,
        { borderColor: dark ? STILLNESS_INK.edge : k.ink },
        pressed && { backgroundColor: dark ? STILLNESS_INK.edge : k.ink },
      ]}
    >
      {({ pressed }) => (
        <Svg width={16} height={16} viewBox="0 0 20 20">
          <Path
            d="M4 4 L16 16 M16 4 L4 16"
            stroke={dark ? (pressed ? STILLNESS_INK.line : STILLNESS_INK.dim) : pressed ? k.paper : k.ink}
            strokeWidth={1.8}
          />
        </Svg>
      )}
    </Pressable>
  );
}

/** Next, quiet, at the foot where the thumb is. It moves on as the thumb lands: the sitting
 *  redraws every second, and a touch that spans a redraw could lose its release. */
/* Next moves on at press-in, so the part changes under the finger. The link
   therefore stays mounted through every part and only hides (`shown` false):
   a control that unmounts with a finger still on it never hears the lift, and
   React Native then drops the next touch on the screen. That lost touch was the
   first press of the hold after the breath, and the first Next of the stillness. */
export function NextLink({ onPress, dark, shown = true }: { onPress: () => void; dark: boolean; shown?: boolean }) {
  const k = useTokens();
  const lang = useLang();
  const label = sittingCopy(lang).next;
  // A touch moves on at press-in; a press that arrives without one (VoiceOver) moves on at press.
  const landed = useRef(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
      onPressIn={() => {
        if (!shown) return;
        landed.current = true;
        onPress();
      }}
      onPress={() => {
        if (shown && !landed.current) onPress();
        landed.current = false;
      }}
      hitSlop={shown ? 8 : 0}
      style={({ pressed }) => [
        styles.next,
        !shown && styles.nextHidden,
        shown && pressed && { backgroundColor: dark ? STILLNESS_INK.edge : k.paper2 },
      ]}
    >
      <Text style={[styles.nextText, { color: dark ? STILLNESS_INK.dim : k.sindoor }]}>{label}</Text>
    </Pressable>
  );
}

/** `pull`: a part arrives in six steps, as a sheet pulled from the press. */
export function Pull({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    t.value = withTiming(1, { duration: 240, easing: Easing.steps(6, true) });
  }, [still, t]);
  const style = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 8 }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** The part's name in the small voice. */
export function PartName({ phase, dark }: { phase: Phase; dark: boolean }) {
  const k = useTokens();
  const lang = useLang();
  return (
    <Text style={[styles.name, lang === "hi" && styles.nameDeva, { color: dark ? STILLNESS_INK.dim : k.ink2 }]}>
      {partLabel(phase, lang)}
    </Text>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 6 },
  segment: { flex: 1, height: 3 },
  cross: { width: 44, height: 44, borderWidth: 1.5, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  next: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8, alignSelf: "flex-end" },
  // Out of the row's flow and out of sight, yet still there to hear its finger lift.
  nextHidden: { position: "absolute", right: 0, top: 0, opacity: 0 },
  nextText: { fontFamily: FONTS.textBold, fontSize: 16, lineHeight: 22 },
  name: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 12 },
  nameDeva: { lineHeight: 24 },
});
