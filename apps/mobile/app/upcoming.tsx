import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MUHURAT } from "~/copy/muhurat";
import { useLang } from "~/i18n/lang";
import { placeLabel } from "~/place/nearest";
import { Capitals } from "~/kit/Capitals";
import { useDeferred } from "~/reminders/deferred";
import { upcomingRows } from "~/reminders/facts";
import { phoneZone } from "~/sitting/useSitting";
import { localDay } from "~/store/day";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* The next 60 days of the river's days, the moon's, Ekadashi and the great
   festivals, each with the Brahma muhurat on the person's clock and in IST. */

export default function UpcomingScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const copy = MUHURAT[lang].upcoming;
  const water = useProfile((s) => s.water);
  const place = useProfile((s) => s.place);
  const hi = lang === "hi";
  const zone = phoneZone();
  const now = new Date();
  const key = water && place ? [water, place.lat, place.lon, zone, lang, localDay(now, zone)].join("|") : null;
  const rows = useDeferred(key, () => (water && place ? upcomingRows({ water, place, timeZone: zone, lang, now, city: placeLabel(place, lang) }) : []));

  return (
    <ScrollView
      style={{ backgroundColor: k.paper }}
      contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
    >
      <QuietLink label={`‹ ${copy.back}`} onPress={() => router.back()} />
      <Capitals size={32}>{copy.title}</Capitals>
      <Text style={[styles.intro, hi && styles.deva, { color: k.ink2 }]}>{copy.intro}</Text>
      {rows && rows.length === 0 ? <Text style={[styles.intro, { color: k.ink2 }]}>{copy.empty}</Text> : null}
      <View>
        {(rows ?? []).map((r) => (
          <View key={r.key} style={[styles.row, { borderBottomColor: k.rule }]}>
            <Text style={[styles.name, hi && styles.nameDeva, { color: k.ink }]}>{r.name}</Text>
            <Text style={[styles.line, hi && styles.deva, { color: k.ink }]}>{r.day}</Text>
            <Text style={[styles.line, hi && styles.deva, { color: k.ink2 }]}>{r.local}</Text>
            <Text style={[styles.line, hi && styles.deva, { color: k.ink2 }]}>{r.ist}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { paddingHorizontal: 16, gap: 10, width: "100%", maxWidth: 448, alignSelf: "center" },
  intro: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  row: { borderBottomWidth: 1.5, paddingVertical: 12 },
  name: { fontFamily: FONTS.displayBold, fontSize: 19, lineHeight: 23 },
  nameDeva: { lineHeight: 28 },
  line: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18 },
});
