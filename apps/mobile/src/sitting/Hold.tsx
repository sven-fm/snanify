import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Text } from "~/kit/Text";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SITTING } from "@/shared/app";
import { sittingCopy } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The sankalp: the household's names small in ink-2, the person's own words in
   Eczar 700, and the hold. The hold is a press with a paper face: the thumb
   sinks it, and sindoor fills it left to right over the hold's eleven seconds,
   on the sitting's own clock. The fill drains the moment the thumb lifts, as
   the machine counts eleven unbroken seconds. The white words are the ink words
   clipped to the fill, so they read on both grounds. */

const DEPTH = 6;
const DRAIN_MS = 120;
/** The face's border, both sides: the white words sit in the box inside it. */
const BORDER = 2;
const ON_SINDOOR = "#ffffff";

const share = (held: number) => Math.min(Math.max(held / SITTING.hold, 0), 1);

export function Hold({
  names,
  sankalp,
  held,
  onHoldStart,
  onHoldEnd,
}: {
  names: string[];
  sankalp: string;
  /** Unbroken seconds held, from the machine. */
  held: number;
  onHoldStart: () => void;
  onHoldEnd: () => void;
}) {
  const k = useTokens();
  const lang = useLang();
  const copy = sittingCopy(lang).vow;
  const still = useReducedMotion();
  const [pressing, setPressing] = useState(false);
  const [width, setWidth] = useState(0);
  const fill = useSharedValue(0);

  // While the thumb is down the fill stands at held / SITTING.hold and runs on
  // toward full at the clock's own pace; each tick re-anchors it to the machine.
  useEffect(() => {
    cancelAnimation(fill);
    if (!pressing) {
      fill.value = withTiming(0, { duration: still ? 0 : DRAIN_MS });
      return;
    }
    const from = share(held);
    fill.value = from;
    if (!still) {
      fill.value = withTiming(1, { duration: (1 - from) * SITTING.hold * 1000, easing: Easing.linear });
    }
  }, [pressing, held, still, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${Number((fill.value * 100).toFixed(2))}%` }));

  const done = held >= SITTING.hold;
  const words = done ? copy.done : pressing ? copy.holding : copy.hold;

  return (
    <View>
      <Text style={[styles.names, lang === "hi" && styles.namesDeva, { color: k.ink2 }]}>{names.join(", ")}</Text>
      <Text style={[styles.sankalp, { color: k.ink }]}>{sankalp}</Text>
      <Text style={[styles.say, lang === "hi" && styles.namesDeva, { color: k.ink2 }]}>{copy.say}</Text>

      <Pressable
        testID="hold-press"
        accessibilityRole="button"
        accessibilityLabel={copy.hold}
        onPressIn={() => {
          setPressing(true);
          onHoldStart();
        }}
        onPressOut={() => {
          setPressing(false);
          onHoldEnd();
        }}
        style={styles.root}
      >
        {pressing ? null : (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {Array.from({ length: DEPTH }, (_, i) => (
              <View
                key={i}
                style={[styles.wall, { top: i + 1, left: i + 1, right: -(i + 1), bottom: -(i + 1), backgroundColor: k.wall }]}
              />
            ))}
          </View>
        )}
        <View
          onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
          style={[
            styles.face,
            { backgroundColor: k.paper, borderColor: k.ink },
            pressing && { transform: [{ translateX: DEPTH }, { translateY: DEPTH }] },
          ]}
        >
          <Text style={[styles.words, { color: k.ink }]}>{words}</Text>
          <Animated.View
            testID="hold-fill"
            pointerEvents="none"
            aria-hidden
            style={[styles.fill, { backgroundColor: k.sindoor }, fillStyle]}>
            <View style={[styles.clip, { width: Math.max(0, width - 2 * BORDER) }]}>
              <Text style={[styles.words, { color: ON_SINDOOR }]}>{words}</Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  names: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 19 },
  namesDeva: { lineHeight: 22 },
  say: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 14 },
  sankalp: { fontFamily: FONTS.displayBold, fontSize: 26, lineHeight: 34, marginTop: 12 },
  root: { position: "relative", alignSelf: "stretch", marginTop: 32 },
  wall: { position: "absolute" },
  face: {
    minHeight: 64,
    borderWidth: BORDER,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  words: { fontFamily: FONTS.textBold, fontSize: 16, lineHeight: 22, textAlign: "center", paddingHorizontal: 16 },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden" },
  clip: { position: "absolute", left: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
});
