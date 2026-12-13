import { router, useFocusEffect, useIsFocused, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { SettingsCog } from "~/ui/SettingsCog";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GAUGE_BY_SLUG, getGhat, greatCircleKm } from "@/shared/app";
import { PATRAS } from "~/copy/patras";
import { distanceLine, headline, morningWords, nextCountLine, readingWords, SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Gauge } from "~/kit/Gauge";
import { Press } from "~/kit/Press";
import { River } from "~/kit/River";
import { WhatsAppGlyph } from "~/kit/WhatsAppGlyph";
import { Thumb } from "~/patra/Thumb";
import { chain } from "~/patras/chain";
import { Week } from "~/patras/Week";
import { useNextOccasion } from "~/reminders/next";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { useStartAfterSetup } from "~/setup/start";
import { phoneZone } from "~/sitting/useSitting";
import { shareToday } from "~/share/share";
import { localDay } from "~/store/day";
import { useDevice } from "~/store/device";
import { usePatras } from "~/store/patras";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { NextCard } from "~/ui/NextCard";
import { TodayCard } from "~/panchang/TodayCard";
import { QuietLink } from "~/ui/Onboarding";

/* The Snan tab: the morning's ready screen. The river and its state, today's
   panchang, the week, the next occasion when there is one, the sheet's edit as
   a link, and one press into the sitting. Once today's snan is done the tab says
   so: the day's sheet with its morning and whether it went home, the next named
   count when it is near, the one press shares it, and sitting again is a link.
   The river at the foot runs only while this tab is on screen.

   The press is pinned: it stands outside the scroll, on the river's horizon, so
   it is on screen whatever the cards above it take. At 390 x 844 the tab has
   761pt over the nav bar (83); the river takes 150 and the press block 100 (12
   over the press, 56 of press, 6 of walls, then 26 so the sun, which stands
   26pt above the river's box, clears the walls), so the scroll keeps 511pt,
   top inset included. Everything else scrolls inside it. */

const FOOT = 150;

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

  // First open's Begin lands here and goes on to the reminders or the sitting.
  useStartAfterSetup();

  const zone = phoneZone();
  const day = localDay(now, zone);
  const entries = usePatras((s) => s.entries);
  const today = entries.find((e) => e.day === day);

  const occasion = useNextOccasion(water && place ? { water, place, timeZone: phoneZone(), lang, now } : null);

  // setupComplete gates this screen, so the water and the place are always set here.
  if (!water || !place) return null;
  const ghat = getGhat(water);
  if (!ghat) return null;

  const river = ghat.river[lang];
  const { reading, offline } = readingFor(feed, cached, water, istToday(now), now);
  const words = readingWords(reading, { river, city: ghat.city[lang] }, lang, offline);
  const km = greatCircleKm([place.lat, place.lon], GAUGE_BY_SLUG[water].ghat);
  const title = (today ? copy.done : headline(lang, now.getHours())).replace("{river}", river);
  const share = () => {
    if (today) shareToday(today, river, lang, useDevice.getState().id).catch((e: unknown) => console.warn("share: the sheet did not open", e));
  };
  const hi = lang === "hi";
  const done = PATRAS[lang];

  const mornings = chain(entries, day);
  const near = today && mornings.next && mornings.next.left <= 3 ? nextCountLine(mornings.next, lang) : null;

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView testID="snan-scroll" style={styles.scroll} contentContainerStyle={[styles.column, { paddingTop: insets.top + 8 }]}>
        <View style={styles.top}>
          <SettingsCog />
        </View>

        <Arrive index={0}>
          <Capitals size={36} accent={river}>
            {title}
          </Capitals>
          <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 10 }]}>
            {ghat.ghat[lang]}, {ghat.city[lang]}
          </Text>
          <Text style={[styles.small, hi && styles.deva, { color: k.ink2 }]}>{distanceLine(km, lang)}</Text>
        </Arrive>

        <Arrive index={1}>
          <Text style={[styles.state, { color: k.ink }]}>{words.state}</Text>
          <View style={styles.gauge}>
            <Gauge percentile={words.percentile} />
          </View>
          <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 8 }]}>{words.figure}</Text>
        </Arrive>

        <Arrive index={2}>
          <TodayCard place={place} timeZone={zone} now={now} />
          <Week chain={mornings} />
        </Arrive>

        {today ? (
          <Arrive index={3}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${morningWords(today.morningNo, lang)}, ${today.shared ? done.sent : done.notSent}`}
              onPress={() => router.push(`/patra/${today.day}` as Href)}
              style={({ pressed }) => [styles.today, { borderColor: k.ink }, pressed && { backgroundColor: k.paper2 }]}
            >
              <Thumb entry={today} width={54} />
              <View style={styles.todayText}>
                <Text style={[styles.morning, hi && styles.morningDeva, { color: k.ink }]}>{morningWords(today.morningNo, lang)}</Text>
                <Text style={[styles.small, hi && styles.deva, { color: today.shared ? k.teal : k.ink2 }]}>
                  {today.shared ? `✓ ${done.sent}` : done.notSent}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: k.ink }]}>›</Text>
            </Pressable>
            {near ? <Text style={[styles.small, hi && styles.deva, styles.near, { color: k.ink }]}>{near}</Text> : null}
          </Arrive>
        ) : null}

        {occasion ? (
          <Arrive index={4}>
            <NextCard river={river} occasion={occasion} />
          </Arrive>
        ) : null}

        <Arrive index={5}>
          <View style={styles.links}>
            {today ? <QuietLink label={copy.sitAgain} onPress={() => router.push("/sitting")} /> : null}
            <QuietLink label={copy.edit} onPress={() => router.push("/edit/place")} />
          </View>
        </Arrive>
      </ScrollView>

      {/* A rule where the scroll ends, so what passes under the press reads as a page going on. */}
      <View style={[styles.edge, { backgroundColor: k.rule }]} />

      {/* The one press, pinned on the river's horizon so it never leaves the screen. */}
      <Arrive index={3} style={styles.pin}>
        <View style={styles.press}>
          {today ? (
            <Press
              variant="share"
              label={today.shared ? copy.shareAgain : SNAN[lang].share}
              leadingIcon={<WhatsAppGlyph color={k.onMarigold} />}
              onPress={share}
            />
          ) : (
            <Press label={copy.begin} onPress={() => router.push("/sitting")} />
          )}
        </View>
      </Arrive>
      <View style={styles.foot}>{focused ? <River height={FOOT} band={words.band ?? undefined} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  column: { paddingHorizontal: 16, paddingBottom: 8, width: "100%", maxWidth: 448, alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "flex-end" },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  state: { fontFamily: FONTS.displayBold, fontSize: 22, lineHeight: 28, marginTop: 20 },
  gauge: { marginTop: 14 },
  near: { marginTop: 10 },
  links: { marginTop: 12 },
  today: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1.5, padding: 10, marginTop: 20 },
  todayText: { flex: 1, gap: 2 },
  morning: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 25 },
  morningDeva: { lineHeight: 31 },
  chevron: { fontFamily: FONTS.textHeavy, fontSize: 20, lineHeight: 24, paddingHorizontal: 4 },
  // The pinned block: the column's width, 12 over the press; under its walls, room for the sun over the horizon.
  pin: { width: "100%", maxWidth: 448, alignSelf: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 26 },
  edge: { height: 1.5, marginHorizontal: 16 },
  press: { marginRight: 6, marginBottom: 6 },
  foot: { height: FOOT },
});
