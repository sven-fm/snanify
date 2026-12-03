import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { showProof, WELCOME } from "~/copy/welcome";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Press } from "~/kit/Press";
import { Seal } from "~/kit/Seal";
import { Text } from "~/kit/Text";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { Dot, Frame } from "~/ui/Onboarding";

/* First open, before the city: what the three minutes are, the seal that says
   free for good, what others say, and Begin. Someone who came from a sheet on
   WhatsApp learns here what they are about to set up. */

export default function WelcomeScreen() {
  const k = useTokens();
  const lang = useLang();
  const copy = WELCOME[lang];
  const hi = lang === "hi";
  const proof = showProof();

  return (
    <Frame title={copy.title} press={<Press label={copy.begin} onPress={() => router.push("/onboarding/place")} />}>
      <Arrive index={0}>
        {copy.lines.map((line) => (
          <View key={line} style={styles.line}>
            <View style={styles.bindu}>
              <Dot color={k.sindoor} size={8} />
            </View>
            <Text style={[styles.lineText, hi && styles.lineDeva, { color: k.ink }]}>{line}</Text>
          </View>
        ))}
      </Arrive>

      <Arrive index={1} style={styles.free}>
        <Seal text={copy.seal} size={74} />
        <View style={styles.freeLines}>
          {copy.free.map((line) => (
            <Text key={line} style={[styles.freeText, hi && styles.freeDeva, { color: k.ink }]}>
              {line}
            </Text>
          ))}
        </View>
      </Arrive>

      {proof ? (
        <Arrive index={2}>
          <View style={[styles.stats, { borderColor: k.ink }]}>
            {[copy.proof.snans, copy.proof.patras].map((s, i) => (
              <View key={s.label} style={[styles.stat, i === 0 && { borderRightWidth: 1.5, borderRightColor: k.ink }]}>
                <Text style={[styles.statN, { color: k.ink }]}>{s.n}</Text>
                <Text style={[styles.statLabel, hi && styles.statDeva, { color: k.ink2 }]}>{s.label}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.quote, hi && styles.quoteDeva, { color: k.ink }]}>“{copy.proof.quote}”</Text>
          <Text style={[styles.who, hi && styles.statDeva, { color: k.ink2 }]}>{copy.proof.who}</Text>
        </Arrive>
      ) : null}
    </Frame>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 10 },
  bindu: { paddingTop: 8 },
  lineText: { flex: 1, fontFamily: FONTS.text, fontSize: 16, lineHeight: 23 },
  lineDeva: { lineHeight: 28 },
  free: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 8 },
  freeLines: { flex: 1 },
  freeText: { fontFamily: FONTS.textBold, fontSize: 16, lineHeight: 22 },
  freeDeva: { lineHeight: 27 },
  stats: { flexDirection: "row", borderWidth: 1.5, marginTop: 20 },
  stat: { flex: 1, paddingVertical: 10, paddingHorizontal: 12 },
  statN: { fontFamily: FONTS.display, fontSize: 24, lineHeight: 28 },
  statLabel: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 16 },
  statDeva: { lineHeight: 20 },
  quote: { fontFamily: FONTS.displayBold, fontSize: 18, lineHeight: 25, marginTop: 16 },
  quoteDeva: { lineHeight: 31 },
  who: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18, marginTop: 4 },
});
