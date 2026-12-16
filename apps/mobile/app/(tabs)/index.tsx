import { router, useFocusEffect, useIsFocused, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Text } from "~/kit/Text";
import { SettingsCog } from "~/ui/SettingsCog";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GAUGE_BY_SLUG, getGhat, greatCircleKm } from "@/shared/app";
import { PATRAS } from "~/copy/patras";
import { distanceLine, headline, morningWords, nextCountLine, readingWords, SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Chevron } from "~/kit/Chevron";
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
import { useSkyClock } from "~/store/skyClock";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { NextCard } from "~/ui/NextCard";
import { TodayCard } from "~/panchang/TodayCard";
import { QuietLink } from "~/ui/Onboarding";

/* The Snan tab: the morning's ready screen, and it never scrolls. The river
   and its state, today's panchang, the week, the next occasion when there is
   one, and one press into the sitting. Once today's snan is done the tab says
   so: the river's state in one line, the day's sheet with its morning and
   whether it went home, the one press shares it, and sitting again is a link.
   The river at the foot runs only while this tab is on screen.

   HOW IT FITS. The screen is three parts, top to bottom: the column at its own
   height, the press, the river. The river takes what the column leaves, from
   FOOT_MAX down to FOOT_MIN. When the column leaves less than FOOT_MIN (a
   small phone, large type, Hindi's taller lines), the tab drops one block and
   measures again: first the week before the snan or the panchang after it,
   then the other, then the next occasion. So every block on screen is whole,
   and the press and the river are always there. At 393 x 852 everything
   stands and the river keeps about 110pt.

   The press stands SUN over the river's box: the sun rises 26pt above the box
   and the press's walls end 12pt above the sun. */

const FOOT_MAX = 150;
const FOOT_MIN = 76;
/** The sun's rise above the river's box (riverParts), and 12 of air over it. */
const SUN = 38;
/** The press block: 12 over the press, 56 of press, 6 of walls, then the sun's room. */
const PIN = 12 + 56 + 6 + SUN;
/** The most blocks the tab drops to fit. */
const DROPS = 3;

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

  // The sky's times are the chosen city's; the day, the week and the Patra stay on the phone's own clock.
  const sky = useSkyClock(now);
  const occasion = useNextOccasion(water && place ? { water, place, timeZone: sky.zone, lang, now } : null);

  // The fit: the screen's height, the column's own height, and how many blocks have stepped aside.
  const [room, setRoom] = useState(0);
  const [drops, setDrops] = useState(0);
  // The column's height, with the layout it was measured in: a height from an
  // earlier layout (one more block, the other language) never drops a block.
  const [fit, setFit] = useState({ tall: 0, of: "" });
  // What steps aside when the screen is short, in this order.
  const showWeek = drops < (today ? 2 : 1);
  const showPanchang = drops < (today ? 1 : 2);
  const showNext = drops < 3;
  // The layout names what is drawn, not how many drops were taken: a drop that
  // hides nothing (no occasion to step aside) changes no height, so no layout
  // event would arrive, and a stale key would throw the river back to its tallest.
  const laid = `${lang}|${today ? 1 : 0}|${showPanchang ? 1 : 0}|${showWeek ? 1 : 0}|${occasion && showNext ? 1 : 0}|${sky.awayIn ? 1 : 0}`;
  // A new font size starts the fit again, as a new screen height does.
  const { fontScale } = useWindowDimensions();
  const shape = `${lang}|${today ? 1 : 0}|${occasion ? 1 : 0}|${Math.round(room)}|${fontScale}|${sky.awayIn ? 1 : 0}`;
  useEffect(() => setDrops(0), [shape]);
  // A drop that hides a block not yet drawn (the panchang card still working out
  // its reading) changes no height, and the phone sends no layout. The column is
  // then as tall as it was measured, so that height stands for the new layout.
  useEffect(() => {
    if (fit.of === laid || fit.tall === 0) return;
    const wait = setTimeout(() => setFit((f) => (f.of === laid ? f : { ...f, of: laid })), 250);
    return () => clearTimeout(wait);
  }, [fit, laid]);
  const fresh = fit.of === laid && fit.tall > 0;
  const left = room > 0 && fresh ? room - fit.tall - PIN : FOOT_MAX;
  useEffect(() => {
    if (left < FOOT_MIN && drops < DROPS) setDrops(drops + 1);
  }, [left, drops]);
  const foot = Math.round(Math.max(FOOT_MIN, Math.min(FOOT_MAX, left)));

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
    <View testID="snan-screen" style={[styles.screen, { backgroundColor: k.paper }]} onLayout={(e) => setRoom(e.nativeEvent.layout.height)}>
      <View testID="snan-column" style={[styles.column, { paddingTop: insets.top + 8 }]} onLayout={(e) => setFit({ tall: e.nativeEvent.layout.height, of: laid })}>
        <View style={styles.top}>
          <SettingsCog />
        </View>

        <Arrive index={0}>
          <Capitals size={36} accent={river}>
            {title}
          </Capitals>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 8 }]}>
            {ghat.ghat[lang]}, {ghat.city[lang]} · {distanceLine(km, lang)}
          </Text>
        </Arrive>

        {today ? (
          <Arrive index={1}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.small, hi && styles.deva, { color: k.ink, marginTop: 12 }]}>
              <Text style={styles.strong}>{words.state}</Text> · {words.figure}
            </Text>
          </Arrive>
        ) : (
          <Arrive index={1}>
            <Text style={[styles.state, { color: k.ink }]}>{words.state}</Text>
            <View style={styles.gauge}>
              <Gauge percentile={words.percentile} />
            </View>
            <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 8 }]}>{words.figure}</Text>
          </Arrive>
        )}

        {sky.awayIn ? (
          <Pressable
            testID="snan-away"
            accessibilityRole="button"
            onPress={() => router.push("/edit/place")}
            hitSlop={8}
            style={({ pressed }) => [styles.away, pressed && { opacity: 0.6 }]}
          >
            <Text style={[styles.small, hi && styles.deva, { color: k.ink2 }]}>
              {copy.away.replace("{phone}", sky.awayIn).replace("{city}", sky.city)}{" "}
              <Text style={[styles.strong, styles.awayPress, { color: k.ink }]}>{copy.awayPress.replace(/ /g, "\u00A0")}</Text>
            </Text>
          </Pressable>
        ) : null}

        <Arrive index={2}>
          {showPanchang ? <TodayCard place={place} timeZone={sky.zone} now={now} /> : null}
          {showWeek ? <Week chain={mornings} /> : null}
        </Arrive>

        {today ? (
          <Arrive index={3}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${morningWords(today.morningNo, lang)}, ${today.shared ? done.sent : done.notSent}`}
              onPress={() => router.push(`/patra/${today.day}` as Href)}
              style={({ pressed }) => [styles.today, { borderColor: k.ink }, pressed && { backgroundColor: k.paper2 }]}
            >
              <Thumb entry={today} width={45} />
              <View style={styles.todayText}>
                <Text style={[styles.morning, hi && styles.morningDeva, { color: k.ink }]}>{morningWords(today.morningNo, lang)}</Text>
                <Text style={[styles.small, hi && styles.deva, { color: today.shared ? k.teal : k.ink2 }]}>
                  {today.shared ? `✓ ${done.sent}` : done.notSent}
                </Text>
                {near ? <Text style={[styles.small, hi && styles.deva, { color: k.ink }]}>{near}</Text> : null}
              </View>
              <Chevron />
            </Pressable>
          </Arrive>
        ) : null}

        {occasion && showNext ? (
          <Arrive index={4}>
            <NextCard river={river} occasion={occasion} onPress={() => router.push("/upcoming")} />
          </Arrive>
        ) : null}

        {today ? (
          <Arrive index={5}>
            <View style={styles.links}>
              <QuietLink label={copy.sitAgain} onPress={() => router.push("/sitting")} />
            </View>
          </Arrive>
        ) : null}
      </View>

      {/* The air the column leaves once the river has its full height. */}
      <View style={styles.air} />

      {/* The one press, over the river's horizon, clear of the sun. */}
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
      <View testID="snan-foot" style={{ height: foot }}>{focused ? <River height={foot} band={words.band ?? undefined} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // The screen never scrolls: a block that would pass the press steps aside instead (see the note above).
  screen: { flex: 1, overflow: "hidden" },
  column: { paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  top: { flexDirection: "row", justifyContent: "flex-end", marginBottom: -6 },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  strong: { fontFamily: FONTS.textBold },
  deva: { lineHeight: 24 },
  state: { fontFamily: FONTS.displayBold, fontSize: 22, lineHeight: 28, marginTop: 14 },
  gauge: { marginTop: 12 },
  links: { marginTop: 4 },
  away: { marginTop: 8 },
  awayPress: { textDecorationLine: "underline" },
  today: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1.5, paddingVertical: 6, paddingHorizontal: 10, marginTop: 12 },
  todayText: { flex: 1 },
  morning: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 25 },
  morningDeva: { lineHeight: 31 },
  air: { flex: 1 },
  // The pinned block: the column's width, 12 over the press; under its walls, the sun's room.
  pin: { width: "100%", maxWidth: 448, alignSelf: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: SUN },
  press: { marginRight: 6, marginBottom: 6 },
});
