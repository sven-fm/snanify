import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SITTING, STILL_FADE_IN, STILL_FADE_OUT, STILLNESS_INK, stillCount } from "@/shared/app";
import { sittingCopy } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";

/* The stillness, 60s, on near black: "Be still with the river." and the
   seconds left in dim ink, each cross-fading into the next on the sitting's
   clock (`count`). The night river sits at the foot; Next leaves early. */

export function Stillness({ into }: { into: number }) {
  const lang = useLang();
  const copy = sittingCopy(lang).stillness;
  const still = useReducedMotion();
  const c = stillCount(SITTING.stillness, into);
  const now = useSharedValue(1);
  const next = useSharedValue(0);

  // Within each second the number stands, then gives way as the next one arrives.
  useEffect(() => {
    if (still) {
      now.value = 1;
      next.value = 0;
      return;
    }
    const ms = (f: number) => Math.round(f * 1000);
    now.value = withSequence(
      withTiming(1, { duration: 0 }),
      withDelay(ms(STILL_FADE_OUT[0]), withTiming(0, { duration: ms(STILL_FADE_OUT[1] - STILL_FADE_OUT[0]), easing: Easing.linear })),
    );
    next.value = withSequence(
      withTiming(0, { duration: 0 }),
      withDelay(ms(STILL_FADE_IN[0]), withTiming(1, { duration: ms(STILL_FADE_IN[1] - STILL_FADE_IN[0]), easing: Easing.linear })),
    );
  }, [into, still, now, next]);

  const nowStyle = useAnimatedStyle(() => ({ opacity: now.value }));
  const nextStyle = useAnimatedStyle(() => ({ opacity: next.value }));

  return (
    <View style={styles.root}>
      <Text style={[styles.line, lang === "hi" && styles.lineDeva]}>{copy.line}</Text>
      <View style={styles.seconds} aria-hidden>
        {/* The fades move views, not text: an animated Text on iOS took the touch from Next each second. */}
        <Animated.View style={nowStyle}>
          <Text style={styles.count}>{c.now}</Text>
        </Animated.View>
        {c.next !== null && !still ? (
          <Animated.View style={[styles.layer, nextStyle]}>
            <Text style={styles.count}>{c.next}</Text>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center" },
  line: { fontFamily: FONTS.displayBold, fontSize: 26, lineHeight: 34, textAlign: "center", color: STILLNESS_INK.line },
  lineDeva: { lineHeight: 40 },
  seconds: { marginTop: 24, minWidth: 120 },
  count: { fontFamily: FONTS.display, fontSize: 58, lineHeight: 64, textAlign: "center", color: STILLNESS_INK.dim, fontVariant: ["tabular-nums"] },
  layer: { position: "absolute", left: 0, right: 0, top: 0 },
});
