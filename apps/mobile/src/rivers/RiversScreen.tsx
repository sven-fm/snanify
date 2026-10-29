import { router, useIsFocused, type Href } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming, cancelAnimation } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { RIVERS, type GhatId } from "@/shared/app";
import { RIVERS_COPY, rowWord } from "~/copy/rivers";
import { readingWords } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Chevron } from "~/kit/Chevron";
import { Gauge } from "~/kit/Gauge";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The Rivers tab: the six waters, live. The person's river leads as a raised
   block, the other five follow as rows, in the site's order. Every dot pulses
   while the tab is in front; every row and the block open that river. Pull to
   refresh asks the feed now. */

const WALLS = 4;

/** The live mark: a small sindoor dot that blinks while the figures are today's. */
function LiveMark({ blinking }: { blinking: boolean }) {
  const k = useTokens();
  const still = useReducedMotion() || !blinking;
  const o = useSharedValue(1);
  useEffect(() => {
    if (still) {
      cancelAnimation(o);
      o.value = 1;
      return;
    }
    o.value = withRepeat(withSequence(withTiming(0.25, { duration: 800 }), withTiming(1, { duration: 800 })), -1);
  }, [still, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View testID="live-mark" style={style}>
      <Svg width={8} height={8} viewBox="0 0 8 8">
        <Circle cx={4} cy={4} r={4} fill={k.sindoor} />
      </Svg>
    </Animated.View>
  );
}

/** The raised block: a paper2 box with hard ink walls that sink under the thumb. */
function Raised({ children, onPress, label }: { children: ReactNode; onPress: () => void; label: string }) {
  const k = useTokens();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.raisedRoot}>
      {({ pressed }) => (
        <>
          {pressed
            ? null
            : Array.from({ length: WALLS }, (_, i) => (
                <View
                  key={i}
                  style={[styles.wall, { top: i + 1, left: i + 1, right: -(i + 1), bottom: -(i + 1), backgroundColor: k.wall }]}
                />
              ))}
          <View
            style={[
              styles.raised,
              { backgroundColor: k.paper2, borderColor: k.ink },
              pressed && { transform: [{ translateX: WALLS }, { translateY: WALLS }] },
            ]}
          >
            {children}
          </View>
        </>
      )}
    </Pressable>
  );
}

export default function RiversScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const copy = RIVERS_COPY[lang];
  const water = useProfile((s) => s.water);
  const { feed, cached, refresh } = useRivers();
  const [refreshing, setRefreshing] = useState(false);
  const hi = lang === "hi";
  const today = istToday();

  const open = (slug: string) => router.push(`/river/${slug}` as Href);
  const pull = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const rows = RIVERS.map((g) => {
    const slug = g.slug as GhatId;
    const r = readingFor(feed, cached, slug, today);
    const words = readingWords(r.reading, { river: g.river[lang], city: g.city[lang] }, lang, r.offline);
    return { g, slug, ...r, words };
  });
  const mine = rows.find((r) => r.slug === water) ?? null;
  const others = rows.filter((r) => r !== mine);
  // The header says "today" only while some figure on the screen is today's.
  const isLive = rows.some((r) => !r.offline);

  return (
    <ScrollView
      style={{ backgroundColor: k.paper }}
      contentContainerStyle={[styles.column, { paddingTop: insets.top + 24, paddingBottom: 32 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={k.sindoor} colors={[k.sindoor]} />}
    >
      <Capitals size={34}>{copy.title}</Capitals>
      <View style={styles.liveRow}>
        {isLive ? <LiveMark blinking={focused} /> : null}
        <Text style={[styles.small, hi && styles.deva, { color: k.ink2 }]}>{isLive ? copy.live : copy.kept}</Text>
      </View>

      {mine ? (
        <Arrive index={0}>
        <Raised label={`${mine.g.river[lang]}, ${mine.words.state}`} onPress={() => open(mine.slug)}>
          <View style={styles.mineTop}>
            <Text style={[styles.key, hi && styles.keyDeva, { color: k.ink2 }]}>{copy.yours}</Text>
            <Text style={[styles.key, { color: k.ink2 }]}>›</Text>
          </View>
          <Capitals size={26} accent={mine.g.river[lang]}>
            {mine.g.river[lang]}
          </Capitals>
          <Text style={[styles.mineState, hi && styles.mineStateDeva, { color: k.ink }]}>{mine.words.state}</Text>
          <Gauge percentile={mine.words.percentile} paused={!focused} />
          <View style={styles.fig}>
            <Text style={[styles.figText, hi && styles.keyDeva, { color: k.ink2 }]}>
              {mine.g.ghat[lang]}, {mine.g.city[lang]}
            </Text>
            <Text style={[styles.figText, hi && styles.keyDeva, { color: k.ink2 }]}>{mine.words.figure}</Text>
          </View>
        </Raised>
        </Arrive>
      ) : null}

      <View style={styles.list}>
        {others.map((r, i) => (
          <Arrive key={r.slug} index={i + 1}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${r.g.river[lang]}, ${rowWord(r.reading, lang)}`}
            onPress={() => open(r.slug)}
            style={({ pressed }) => [styles.row, { borderBottomColor: k.rule }, pressed && { backgroundColor: k.paper2 }]}
          >
            <View style={styles.rowText}>
              <View style={styles.rowTop}>
                <Text style={[styles.name, hi && styles.nameDeva, { color: k.ink }]}>{r.g.river[lang]}</Text>
                <Text style={[styles.word, hi && styles.keyDeva, { color: k.ink }]}>{rowWord(r.reading, lang)}</Text>
              </View>
              <Text style={[styles.place, hi && styles.keyDeva, { color: k.ink2 }]}>
                {r.g.ghat[lang]}, {r.g.city[lang]}
              </Text>
              <Gauge percentile={r.words.percentile} compact paused={!focused} />
            </View>
            <Chevron />
          </Pressable>
          </Arrive>
        ))}
      </View>
      <Text style={[styles.source, hi && styles.sourceDeva, { color: k.ink2 }]}>{copy.source}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, flexShrink: 1 },
  deva: { lineHeight: 24 },
  source: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17, marginTop: 20 },
  sourceDeva: { lineHeight: 21 },
  liveRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6, marginBottom: 14 },
  raisedRoot: { marginRight: WALLS, marginBottom: WALLS, position: "relative" },
  wall: { position: "absolute" },
  raised: { borderWidth: 2, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 14 },
  mineTop: { flexDirection: "row", justifyContent: "space-between" },
  key: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  keyDeva: { lineHeight: 21 },
  mineState: { fontFamily: FONTS.displayBold, fontSize: 18, lineHeight: 22, marginTop: 6, marginBottom: 10 },
  mineStateDeva: { lineHeight: 28 },
  fig: { marginTop: 10, gap: 2 },
  figText: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17 },
  list: { marginTop: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1.5, paddingVertical: 12, minHeight: 44 },
  rowText: { flex: 1, minWidth: 0 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 8 },
  name: { fontFamily: FONTS.displayBold, fontSize: 19, lineHeight: 24, flexShrink: 1 },
  nameDeva: { lineHeight: 28 },
  word: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  place: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17, marginBottom: 8 },
});
