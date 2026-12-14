import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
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
import { PasteHint } from "~/share/PasteHint";
import { markCountLine, morningWords, sittingCopy, SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Press } from "~/kit/Press";
import { Seal } from "~/kit/Seal";
import { isNamedCount } from "~/patras/chain";
import { WhatsAppGlyph } from "~/kit/WhatsAppGlyph";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The mark, 20s: "Snan done." in capitals, one ink line writing itself across
   the twenty seconds, the morning badge stamping in from the second morning,
   on the 11th, 21st, 40th and 108th morning one register line naming the
   count ("Your 11th morning."), stamped in with the badge, the day's sheet
   pulled from the press as soon as it is drawn, and the marigold press
   "Share now". The sheet is shown before it is sent. */

/** The sheet on the mark: a 9:16 card this wide. */
const SHEET_W = 84;

/** `pull`, longer: the sheet comes up out of the press in six steps once its picture is on the phone. */
function Sheet({ uri }: { uri: string }) {
  const k = useTokens();
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    t.value = withTiming(1, { duration: 360, easing: Easing.steps(6, true) });
  }, [still, t]);
  const style = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 24 }] }));
  return (
    <Animated.View style={[styles.sheet, { borderColor: k.ink, backgroundColor: k.paper3 }, style]}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
    </Animated.View>
  );
}

/** `stamp`: the seal lands from scale 1.15 and -14 degrees to its rest in 180ms, stepped. `flat` lands a line square, from -14 to 0. */
function Stamp({ children, flat = false }: { children: React.ReactNode; flat?: boolean }) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) t.value = withTiming(1, { duration: 180, easing: Easing.steps(4, true) });
  }, [still, t]);
  // The seal rests at +10 degrees on its own; the stamp turns it in from -14.
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1.15 - 0.15 * t.value }, { rotate: `${(flat ? -14 : -24) * (1 - t.value)}deg` }],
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
  sheet,
  onShare,
}: {
  into: number;
  /** The mark's twenty seconds are over. */
  finished: boolean;
  /** The day's morning count, once the mark has recorded it. */
  morningNo: number | null;
  /** The day's sheet thumbnail, once it is drawn. */
  sheet: string | null;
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
      {morningNo !== null && isNamedCount(morningNo) ? (
        <View style={styles.count}>
          <Stamp flat>
            <Text style={[styles.countText, lang === "hi" && styles.countDeva, { color: k.ink }]}>{markCountLine(morningNo, lang)}</Text>
          </Stamp>
        </View>
      ) : null}
      <View style={styles.afterRow}>
        {sheet ? <Sheet uri={sheet} /> : null}
        <Text style={[styles.after, lang === "hi" && styles.afterDeva, { color: k.ink2 }]}>{copy.after}</Text>
      </View>
      <View style={styles.press}>
        <Press variant="share" label={SNAN[lang].share} leadingIcon={<WhatsAppGlyph color={k.onMarigold} />} onPress={onShare} />
        <PasteHint />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16 },
  title: { flex: 1 },
  track: { height: 2, marginTop: 20 },
  line: { height: 2 },
  // The named count's line: Eczar, the register's face, as the morning on the Snan tab sets it.
  count: { marginTop: 16, alignItems: "flex-start" },
  countText: { fontFamily: FONTS.displayBold, fontSize: 22, lineHeight: 27 },
  countDeva: { lineHeight: 34 },
  afterRow: { flexDirection: "row", alignItems: "flex-end", gap: 16, marginTop: 28 },
  sheet: { width: SHEET_W, height: Math.round((SHEET_W * 16) / 9), borderWidth: 1.5, overflow: "hidden" },
  after: { flex: 1, fontFamily: FONTS.text, fontSize: 15, lineHeight: 22 },
  afterDeva: { lineHeight: 26 },
  press: { marginTop: 12, marginRight: 6 },
});
