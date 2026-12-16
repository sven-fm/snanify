import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import type { ReadingWords } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Gauge } from "~/kit/Gauge";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The reading, 15s: the river's name in sindoor capitals, the ghat, the state
   word, one plain sentence, the gauge with its dot pulsing so the eye knows
   where to look, and the figure that proves it, small, for anyone who wants to
   check. A usual-flow reading draws no dot and claims nothing about today. */

/** The figure's last four words hold together, so a narrow phone never leaves "year" alone on a line. */
const NBSP = "\u00A0";
export function keepTail(line: string): string {
  const words = line.split(" ");
  return words.length <= 4 ? line : `${words.slice(0, -4).join(" ")} ${words.slice(-4).join(NBSP)}`;
}

export function Reading({ river, place, words }: { river: string; place: string; words: ReadingWords }) {
  const k = useTokens();
  const lang = useLang();
  return (
    <View>
      <Capitals size={40} accent={river}>
        {river}
      </Capitals>
      <Text style={[styles.small, lang === "hi" && styles.deva, { color: k.ink2, marginTop: 8 }]}>{place}</Text>
      <Text style={[styles.state, { color: k.ink }]}>{words.state}</Text>
      <Text style={[styles.sentence, lang === "hi" && styles.sentenceDeva, { color: k.ink }]}>{words.sentence}</Text>
      <View style={styles.gauge}>
        <Gauge percentile={words.percentile} />
      </View>
      <Text style={[styles.small, lang === "hi" && styles.deva, { color: k.ink2, marginTop: 10 }]}>{keepTail(words.figure)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  state: { fontFamily: FONTS.displayBold, fontSize: 24, lineHeight: 30, marginTop: 22 },
  sentence: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 24, marginTop: 6 },
  sentenceDeva: { lineHeight: 28 },
  gauge: { marginTop: 22 },
});
