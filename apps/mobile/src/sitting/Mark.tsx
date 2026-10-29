import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SITTING } from "@/shared/app";
import { morningWords, sittingCopy, SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Press } from "~/kit/Press";
import { Seal } from "~/kit/Seal";
import { WhatsAppGlyph } from "~/kit/WhatsAppGlyph";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The mark, 20s: "Snan done." in capitals, one ink line writing itself across
   the twenty seconds, the morning badge stamping in from the second morning,
   and the marigold press "Share now". */

/** `stamp`: the seal lands from scale 1.15 and -14 degrees to its rest in 180ms, stepped. */
function Stamp({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) t.value = withTiming(1, { duration: 180, easing: Easing.steps(4, true) });
  }, [still, t]);
  // The seal rests at +10 degrees on its own; the stamp turns it in from -14.
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1.15 - 0.15 * t.value }, { rotate: `${-24 * (1 - t.value)}deg` }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** One ink line across the mark, re-anchored to the clock on each tick. */
function MarkLine({ into, finished }: { into: number; finished: boolean }) {
  const k = useTokens();
  const still = useReducedMotion();
  const w = useSharedValue(0);
  useEffect(() => {
    if (still || finished) {
      w.value = 1;
      return;
    }
    const from = Math.min(into / SITTING.mark, 1);
    w.value = withSequence(
      withTiming(from, { duration: 0 }),
      withTiming(1, { duration: (1 - from) * SITTING.mark * 1000, easing: Easing.linear }),
    );
  }, [into, finished, still, w]);
  const style = useAnimatedStyle(() => ({ width: `${Number((w.value * 100).toFixed(2))}%` }));
  return (
    <View style={styles.track} aria-hidden>
      <Animated.View style={[styles.line, { backgroundColor: k.ink }, style]} />
    </View>
  );
}

export function Mark({
  into,
  finished,
  morningNo,
  onShare,
}: {
  into: number;
  /** The mark's twenty seconds are over. */
  finished: boolean;
  /** The day's morning count, once the mark has recorded it. */
  morningNo: number | null;
  onShare: () => void;
}) {
  const k = useTokens();
  const lang = useLang();
  const copy = sittingCopy(lang).mark;

  return (
    <View>
      <View style={styles.head}>
        <View style={styles.title}>
          <Capitals size={40}>{copy.done}</Capitals>
        </View>
        {morningNo !== null && morningNo >= 2 ? (
          <Stamp>
            <Seal text={morningWords(morningNo, lang)} />
          </Stamp>
        ) : null}
      </View>
      <MarkLine into={into} finished={finished} />
      <Text style={[styles.after, lang === "hi" && styles.afterDeva, { color: k.ink2 }]}>{copy.after}</Text>
      <View style={styles.press}>
        <Press variant="share" label={SNAN[lang].share} leadingIcon={<WhatsAppGlyph color={k.onMarigold} />} onPress={onShare} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16 },
  title: { flex: 1 },
  track: { height: 2, marginTop: 20 },
  line: { height: 2 },
  after: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 22, marginTop: 32 },
  afterDeva: { lineHeight: 26 },
  press: { marginTop: 12, marginRight: 6 },
});
