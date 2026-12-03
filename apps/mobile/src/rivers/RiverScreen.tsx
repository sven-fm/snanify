import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cityDay, GAUGE_BY_SLUG, PALETTE, getGhat, greatCircleKm, type City, type GhatId } from "@/shared/app";
import { flowLabel, percentileWords, RIVERS_COPY } from "~/copy/rivers";
import { distanceLine, flowFigure, readingWords } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Gauge } from "~/kit/Gauge";
import { Press } from "~/kit/Press";
import { GHAT_PLATES } from "~/patra/sources";
import { useDeferred } from "~/reminders/deferred";
import { sayTime, useNextOccasion } from "~/reminders/next";
import { istToday, readingFor } from "~/rivers/feed";
import { Spark } from "~/rivers/Spark";
import { useRivers } from "~/rivers/useRivers";
import { phoneZone } from "~/sitting/useSitting";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* One river: its plate (a print, so it stays on day paper in both schemes), its
   name in capitals, the state and the gauge, the last days as a line, sunrise,
   the next occasion for this water, the figure and its rank, the site's caution
   where the water has one, then the one press (sit with this water, today only)
   and the traditions from the site's river pages, in the third person, and
   the data's source line at the foot, as on the site's /rivers. At
   Talakaveri the caution comes first of all. The Gauge pulses only while the
   screen is in front. */

const IST = "Asia/Kolkata";

/** "06:31 IST" from the feed's IST wall clock "2026-10-29T06:31", when it is today's. */
function feedSunrise(sunrise: string | null, today: string): string | null {
  return sunrise && sunrise.slice(0, 10) === today ? `${sunrise.slice(11, 16)} IST` : null;
}

/** A fact to read before choosing this water, set off by a sindoor rule at its edge, as on the site. */
function Caution({ label, text }: { label: string; text: string }) {
  const k = useTokens();
  const hi = useLang() === "hi";
  return (
    <View style={[styles.caution, { borderLeftColor: k.sindoor }]}>
      <Text style={[styles.cautionLabel, hi && styles.cautionLabelDeva, { color: k.ink }]}>{label}</Text>
      <Text style={[styles.cautionText, hi && styles.cautionTextDeva, { color: k.ink }]}>{text}</Text>
    </View>
  );
}

function Cell({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const k = useTokens();
  const hi = useLang() === "hi";
  return (
    <View style={[styles.cell, { borderBottomColor: k.rule }]}>
      <Text style={[styles.cellKey, hi && styles.keyDeva, { color: k.ink2 }]}>{label}</Text>
      <Text style={[styles.cellValue, hi && styles.cellValueDeva, { color: k.ink }]}>{value}</Text>
      {sub ? <Text style={[styles.cellKey, hi && styles.keyDeva, { color: k.ink2 }]}>{sub}</Text> : null}
    </View>
  );
}

export default function RiverScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const place = useProfile((s) => s.place);
  const { feed, cached } = useRivers();
  const [now] = useState(() => new Date());
  const ghat = getGhat(String(slug));
  const copy = RIVERS_COPY[lang];
  const hi = lang === "hi";
  const water = ghat?.slug as GhatId | undefined;

  const today = istToday(now);
  const found = water ? readingFor(feed, cached, water, today) : null;
  const fromFeed = water ? feedSunrise((feed ?? cached)?.waters.find((w) => w.slug === water)?.sunrise ?? null, today) : null;
  // The feed's sunrise is today's only while the feed is; else the sky at the ghat, worked out after the frame.
  const computed = useDeferred(water && !fromFeed ? `sun|${water}|${today}` : null, () => {
    const at = GAUGE_BY_SLUG[water!].ghat;
    const day = cityDay({ lat: at[0], lon: at[1], zone: IST } as unknown as City, now);
    return day ? `${sayTime(day.sunrise, IST, lang)} IST` : null;
  });
  const sunrise = fromFeed ?? computed;

  const occasion = useNextOccasion(
    water && place ? { water, place, timeZone: phoneZone(), lang, now } : null,
  );

  if (!ghat || !water || !found) return null;
  const river = ghat.river[lang];
  const { reading, offline } = found;
  const words = readingWords(reading, { river, city: ghat.city[lang] }, lang, offline);
  const km = place ? greatCircleKm([place.lat, place.lon], GAUGE_BY_SLUG[water].ghat) : null;
  // Talakaveri is a spring in a temple tank: its screen says so before anything else (rivers.ts, rule 6).
  const caution = ghat.caution ? <Caution label={copy.river.caution} text={ghat.caution[lang]} /> : null;
  const cautionFirst = ghat.form === "temple-tank";
  const back = () => (router.canGoBack() ? router.back() : router.replace("/rivers"));

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}>
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <QuietLink label={`‹ ${copy.back}`} onPress={back} />
        </View>
        {cautionFirst ? <View style={styles.cautionFirst}>{caution}</View> : null}
        <Image
          accessibilityIgnoresInvertColors
          accessibilityLabel={`${ghat.ghat[lang]}, ${ghat.city[lang]}`}
          source={GHAT_PLATES[water]}
          resizeMode="cover"
          style={[styles.hero, { backgroundColor: PALETTE.day.paper }]}
        />

        <View style={styles.column}>
          <Capitals size={34} accent={river}>
            {river}
          </Capitals>
          <Text style={[styles.small, hi && styles.deva, { color: k.ink2, marginTop: 6 }]}>
            {ghat.ghat[lang]}, {ghat.city[lang]}
            {km !== null ? `. ${distanceLine(km, lang)}` : ""}
          </Text>

          <Text style={[styles.state, hi && styles.stateDeva, { color: k.ink }]}>{words.state}</Text>
          <View style={styles.gauge}>
            <Gauge percentile={words.percentile} paused={!focused} />
          </View>
          {reading.kind === "modelled" ? (
            <View style={styles.spark}>
              {/* A feed kept from before the month arrived holds eleven days: the label waits for the month. */}
              {reading.series.length >= MONTH_DAYS ? (
                <Text style={[styles.sparkLabel, hi && styles.keyDeva, { color: k.ink2 }]}>{copy.river.lastMonth}</Text>
              ) : null}
              <Spark series={reading.series} />
            </View>
          ) : null}

          <View style={[styles.grid, { borderTopColor: k.rule }]}>
            {sunrise ? <Cell label={copy.river.sunrise} value={sunrise} /> : null}
            {occasion ? <Cell label={copy.river.next} value={occasion.name} sub={occasion.day} /> : null}
            <Cell label={flowLabel(reading, offline, lang)} value={flowFigure(reading.cumecs)} />
            {reading.kind === "modelled" ? (
              <Cell label={copy.river.since} value={percentileWords(reading.percentile, lang)} />
            ) : null}
          </View>

          {cautionFirst ? null : caution}

          <View style={styles.press}>
            <Press
              label={copy.river.sit.replace("{river}", river)}
              onPress={() => router.push({ pathname: "/sitting", params: { water } })}
            />
          </View>

          <Text style={[styles.heading, hi && styles.headingDeva, { color: k.ink }]}>{copy.river.traditions}</Text>
          {ghat.tradition.map((t) => (
            <View key={t.key} style={[styles.tradition, { borderBottomColor: k.rule }]}>
              <Text style={[styles.tName, hi && styles.tNameDeva, { color: k.ink }]}>{t.name[lang]}</Text>
              <Text style={[styles.small, hi && styles.deva, { color: k.ink2 }]}>{t.note[lang]}</Text>
            </View>
          ))}
          <Text style={[styles.source, hi && styles.sourceDeva, { color: k.ink2 }]}>{copy.source}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

/** A series this long reads as the last month. */
const MONTH_DAYS = 28;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1 },
  top: { paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  hero: { width: "100%", height: 130, marginTop: 4 },
  column: { paddingHorizontal: 16, paddingTop: 12, width: "100%", maxWidth: 448, alignSelf: "center" },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  state: { fontFamily: FONTS.displayBold, fontSize: 22, lineHeight: 28, marginTop: 16 },
  stateDeva: { lineHeight: 34 },
  gauge: { marginTop: 10 },
  spark: { marginTop: 14 },
  sparkLabel: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17, marginBottom: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", borderTopWidth: 1.5, marginTop: 14 },
  cell: { width: "50%", paddingVertical: 8, paddingRight: 8, borderBottomWidth: 1.5 },
  cellKey: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17 },
  keyDeva: { lineHeight: 21 },
  cellValue: { fontFamily: FONTS.displayBold, fontSize: 16, lineHeight: 20 },
  cellValueDeva: { lineHeight: 26 },
  press: { marginTop: 18, marginRight: 6 },
  caution: { borderLeftWidth: 4, paddingLeft: 16, marginTop: 24, gap: 6 },
  cautionFirst: { paddingHorizontal: 16, paddingBottom: 20, marginTop: -16, width: "100%", maxWidth: 448, alignSelf: "center" },
  cautionLabel: { fontFamily: FONTS.displayBold, fontSize: 17, lineHeight: 22 },
  cautionLabelDeva: { lineHeight: 28 },
  cautionText: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 24 },
  cautionTextDeva: { lineHeight: 27 },
  heading: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 26, marginTop: 28 },
  headingDeva: { lineHeight: 32 },
  tradition: { paddingVertical: 12, borderBottomWidth: 1.5, gap: 4 },
  tName: { fontFamily: FONTS.displayBold, fontSize: 17, lineHeight: 22 },
  tNameDeva: { lineHeight: 28 },
  source: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17, marginTop: 20 },
  sourceDeva: { lineHeight: 21 },
});
