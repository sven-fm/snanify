import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { PANCHANG } from "~/copy/panchang";
import { useLang } from "~/i18n/lang";
import { Chevron } from "~/kit/Chevron";
import { Text } from "~/kit/Text";
import { panchangKept, panchangKey } from "~/panchang/facts";
import { Moon } from "~/panchang/Moon";
import { nakshatraShort, sunWords, tithiWords } from "~/panchang/words";
import { useDeferred } from "~/reminders/deferred";
import type { Place } from "~/reminders/plan";
import { localDay } from "~/store/day";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* Today's panchang on the Snan tab, under the gauge: the tithi with its paksha,
   then the nakshatra, sunrise and Brahma muhurat, the moon at the side. The
   whole block opens the Panchang screen. It is kept tight so the Begin press
   stays above the fold at 390 x 844: 70pt tall in English (a 23pt line and two
   16pt lines), 59pt in Hindi, where the two small readings share one line
   (Martel Sans sets the Devanagari line, "सुबह 7:42" and all, in about 250pt
   of the 255 the text column has; the English "Sunrise 7:42 AM, Brahma
   muhurat 5:58 AM" runs to about 290 and is set at up to 15% smaller, never
   cut). The reading is worked out
   after the frame, so the tab draws at once and the card arrives. */

export function TodayCard({ place, timeZone, now }: { place: Place; timeZone: string; now: Date }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const input = { place, timeZone, day: localDay(now, timeZone) };
  const p = useDeferred(panchangKey(input), () => panchangKept(input));
  if (!p) return null;

  const tithi = tithiWords(p, lang);
  const nak = nakshatraShort(p, lang);
  const sun = sunWords(p, timeZone, lang);
  const small = hi ? [`${nak}, ${sun}`] : [nak, sun];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${PANCHANG[lang].link}: ${tithi}, ${nak}, ${sun}`}
      onPress={() => router.push("/panchang")}
      style={({ pressed }) => [styles.card, { borderColor: k.ink }, pressed && { backgroundColor: k.paper2 }]}
    >
      <Moon illumination={p.moon.illumination} waxing={p.moon.waxing} size={30} />
      <View style={styles.text}>
        <Text numberOfLines={1} style={[styles.tithi, hi && styles.tithiDeva, { color: k.ink }]}>
          {tithi}
        </Text>
        {small.map((line) => (
          <Text key={line} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[styles.small, hi && styles.smallDeva, { color: k.ink2 }]}>
            {line}
          </Text>
        ))}
      </View>
      <Chevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1.5, paddingVertical: 6, paddingHorizontal: 10, marginTop: 10 },
  text: { flex: 1 },
  tithi: { fontFamily: FONTS.displayBold, fontSize: 19, lineHeight: 23 },
  tithiDeva: { fontSize: 18, lineHeight: 25 },
  small: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 16 },
  smallDeva: { lineHeight: 19 },
});
