import { router, useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { GAUGE_BY_SLUG, getGhat, greatCircleKm } from "@/shared/app";
import { distanceLine, headline, readingWords, SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Gauge } from "~/kit/Gauge";
import { Press } from "~/kit/Press";
import { River } from "~/kit/River";
import { useNextOccasion } from "~/reminders/next";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { phoneZone } from "~/sitting/useSitting";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* The Snan tab: the morning's ready screen. The river and its state, the next
   occasion when there is one, one press into the sitting, and the sheet's edit
   under it. The river at the foot runs only while this tab is on screen. */

const FOOT = 150;

function Gear({ color }: { color: string }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (r: number) => `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(7.2)}L${p(10.4)}`;
  }).join("");
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d={teeth} stroke={color} strokeWidth={3} fill="none" />
      <Circle cx={12} cy={12} r={6} stroke={color} strokeWidth={2} fill="none" />
      <Circle cx={12} cy={12} r={2.2} fill={color} />
    </Svg>
  );
}

export default function SnanScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const copy = SNAN[lang].tab;
  const water = useProfile((s) => s.water);
  const place = useProfile((s) => s.place);
  const { feed, cached } = useRivers();
  // The morning this screen speaks of: taken again whenever the tab comes into view or the app returns.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") setNow(new Date());
    });
    return () => sub.remove();
  }, []);

  const occasion = useNextOccasion(water && place ? { water, place, timeZone: phoneZone(), lang, now } : null);

  // setupComplete gates this screen, so the water and the place are always set here.
  if (!water || !place) return null;
  const ghat = getGhat(water);
  if (!ghat) return null;

  const river = ghat.river[lang];
  const { reading, offline } = readingFor(feed, cached, water, istToday(now));
  const words = readingWords(reading, { river, city: ghat.city[lang] }, lang, offline);
  const km = greatCircleKm([place.lat, place.lon], GAUGE_BY_SLUG[water].ghat);
  const title = headline(lang, now.getHours()).replace("{river}", river);
  const hi = lang === "hi";

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView contentContainerStyle={[styles.column, { paddingTop: insets.top + 8 }]}>
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.settings}
            onPress={() => router.push("/settings")}
            style={({ pressed }) => [styles.gear, pressed && { backgroundColor: k.paper2 }]}
          >
            <Gear color={k.ink} />
          </Pressable>
        </View>

        <Capitals size={36} accent={river}>
          {title}
        </Capitals>
        <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 10 }]}>
          {ghat.ghat[lang]}, {ghat.city[lang]}
        </Text>
        <Text style={[styles.small, hi && styles.deva, { color: k.ink2 }]}>{distanceLine(km, lang)}</Text>

        <Text style={[styles.state, { color: k.ink }]}>{words.state}</Text>
        <View style={styles.gauge}>
          <Gauge percentile={words.percentile} />
        </View>
        <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 8 }]}>{words.figure}</Text>

        {occasion ? (
          <View style={[styles.card, { backgroundColor: k.marigold, borderColor: k.ink }]}>
            <Text style={[styles.cardKey, { color: k.onMarigold }]}>{copy.comingUp.replace("{river}", river)}</Text>
            <Text style={[styles.cardName, { color: k.onMarigold }]}>{occasion.name}</Text>
            <Text style={[styles.cardWhen, { color: k.onMarigold }]}>
              {occasion.day}, {occasion.window}
            </Text>
          </View>
        ) : null}

        <View style={styles.spacer} />
        <View style={styles.press}>
          <Press label={copy.begin} onPress={() => router.push("/sitting")} />
        </View>
        <QuietLink label={copy.edit} onPress={() => router.push("/edit/place")} />
      </ScrollView>
      <View style={styles.foot}>{focused ? <River height={FOOT} band={words.band ?? undefined} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 12, width: "100%", maxWidth: 448, alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "flex-end" },
  gear: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: -10 },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  state: { fontFamily: FONTS.displayBold, fontSize: 22, lineHeight: 28, marginTop: 20 },
  gauge: { marginTop: 14 },
  card: { borderWidth: 2, paddingVertical: 10, paddingHorizontal: 12, marginTop: 20 },
  cardKey: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  cardName: { fontFamily: FONTS.display, fontSize: 20, lineHeight: 24 },
  cardWhen: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17 },
  spacer: { flexGrow: 1, minHeight: 24 },
  press: { marginRight: 6, marginBottom: 6 },
  foot: { height: FOOT },
});
