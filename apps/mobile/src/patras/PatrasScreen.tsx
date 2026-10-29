import { router, type Href } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGhat, PALETTE } from "@/shared/app";
import { PATRAS } from "~/copy/patras";
import { TABS } from "~/i18n/copy";
import { t, useLang, type Lang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { useAccountActions } from "~/account/actions";
import { counts, dayLabel, groupByMonth } from "~/patras/group";
import { sendEntry } from "~/patras/send";
import { usePatras, type PatraEntry } from "~/store/patras";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The Patras tab: a dated shelf. The save card leads while nobody is signed in,
   then the three counts, then the months newest first. Each row is the sheet's
   own picture, the day and the water, the tithi, a marigold tag on an occasion,
   and the share state: "Sent" in teal, or "Ready to send" with a small Send. */

const SIDE = 16;

function AccountCard({ mornings }: { mornings: number }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const copy = PATRAS[lang].account;
  const actions = useAccountActions();
  if (actions.signedIn || mornings === 0) return null;
  const title = mornings === 1 ? copy.titleOne : copy.title.replace("{n}", String(mornings));
  // An ink block in both schemes: its ground is the day ink, its type the day paper.
  const ground = PALETTE.day.ink;
  const paper = PALETTE.day.paper;
  const doors: { label: string; onPress: () => void; filled: boolean }[] = [
    { label: copy.apple, onPress: actions.apple, filled: true },
    { label: copy.google, onPress: actions.google, filled: true },
    { label: copy.email, onPress: actions.email, filled: false },
  ];
  return (
    <View style={[styles.card, { backgroundColor: ground, borderColor: k.ink }]}>
      <Text style={[styles.cardTitle, hi && styles.cardTitleDeva, { color: k.marigold }]}>{title}</Text>
      <Text style={[styles.cardLine, hi && styles.cardLineDeva, { color: PALETTE.night.ink2 }]}>{copy.line}</Text>
      <View style={styles.doors}>
        {doors.map((d) => (
          <Pressable
            key={d.label}
            accessibilityRole="button"
            accessibilityLabel={d.label}
            onPress={d.onPress}
            style={({ pressed }) => [
              styles.door,
              { borderColor: paper, backgroundColor: pressed ? k.marigold : d.filled ? paper : ground },
            ]}
          >
            {({ pressed }) => (
              <Text style={[styles.doorText, { color: pressed ? k.onMarigold : d.filled ? ground : paper }]}>{d.label}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Stats({ entries }: { entries: PatraEntry[] }) {
  const k = useTokens();
  const lang = useLang();
  const labels = PATRAS[lang].stats;
  const c = counts(entries);
  const cells = [
    { n: c.mornings, label: labels.mornings },
    { n: c.waters, label: labels.waters },
    { n: c.sent, label: labels.sent },
  ];
  return (
    <View style={[styles.stats, { borderColor: k.ink }]}>
      {cells.map((cell, i) => (
        <View key={cell.label} style={[styles.stat, i < cells.length - 1 && { borderRightWidth: 1.5, borderRightColor: k.ink }]}>
          <Text style={[styles.statN, { color: k.ink }]}>{cell.n}</Text>
          <Text style={[styles.statLabel, lang === "hi" && styles.labelDeva, { color: k.ink2 }]}>{cell.label}</Text>
        </View>
      ))}
    </View>
  );
}

function Thumb({ uri }: { uri: string | null }) {
  const k = useTokens();
  return (
    <View style={[styles.thumb, { borderColor: k.ink, backgroundColor: k.paper3 }]}>
      {uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
    </View>
  );
}

function Row({ entry, lang }: { entry: PatraEntry; lang: Lang }) {
  const k = useTokens();
  const hi = lang === "hi";
  const copy = PATRAS[lang];
  const river = getGhat(entry.water)?.river[lang] ?? "";
  const title = `${dayLabel(entry.day, lang)}, ${river}`;
  const occasion = entry.occasion?.[lang];
  return (
    <View style={[styles.row, { borderBottomColor: k.rule }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={() => router.push(`/patra/${entry.day}` as Href)}
        style={({ pressed }) => [styles.rowMain, pressed && { backgroundColor: k.paper2 }]}
      >
        <Thumb uri={entry.imageUri} />
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, hi && styles.rowTitleDeva, { color: k.ink }]}>{title}</Text>
          <Text style={[styles.rowSub, hi && styles.rowSubDeva, { color: k.ink2 }]}>{entry.tithi[lang]}</Text>
          {occasion ? (
            <View style={[styles.tag, { backgroundColor: k.marigold, borderColor: k.ink }]}>
              <Text style={[styles.tagText, { color: k.onMarigold }]}>{occasion}</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
      {entry.shared ? (
        <Text style={[styles.sent, hi && styles.rowSubDeva, { color: k.teal }]}>{`${copy.sent} ✓`}</Text>
      ) : (
        <View style={styles.unsent}>
          <Text style={[styles.rowSub, hi && styles.rowSubDeva, { color: k.ink2 }]}>{copy.notSent}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${copy.send}, ${title}`}
            onPress={() => sendEntry(entry, lang)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={({ pressed }) => [styles.sendBtn, { backgroundColor: pressed ? k.haldi : k.marigold, borderColor: k.ink }]}
          >
            <Text style={[styles.sendText, { color: k.onMarigold }]}>{copy.send}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export default function PatrasScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const entries = usePatras((s) => s.entries);
  const groups = groupByMonth(entries, lang);
  const copy = PATRAS[lang];

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView contentContainerStyle={[styles.column, { paddingTop: insets.top + 24, paddingBottom: 24 }]}>
        <Capitals size={34}>{t(TABS, lang).patras}</Capitals>
        <AccountCard mornings={entries.length} />
        {entries.length > 0 ? <Stats entries={entries} /> : <Text style={[styles.empty, lang === "hi" && styles.rowSubDeva, { color: k.ink2 }]}>{copy.empty}</Text>}
        {groups.map((g) => (
          <View key={g.month}>
            <Text style={[styles.month, lang === "hi" && styles.labelDeva, { color: k.ink2 }]}>{g.month}</Text>
            {g.entries.map((e) => (
              <Row key={e.day} entry={e} lang={lang} />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { paddingHorizontal: SIDE, width: "100%", maxWidth: 448, alignSelf: "center" },
  card: { padding: 14, marginTop: 14, borderWidth: 2 },
  cardTitle: { fontFamily: FONTS.display, fontSize: 22, lineHeight: 25 },
  cardTitleDeva: { lineHeight: 30 },
  cardLine: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 12 },
  cardLineDeva: { lineHeight: 23 },
  doors: { flexDirection: "row", gap: 8 },
  door: { flex: 1, minHeight: 44, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  doorText: { fontFamily: FONTS.textBold, fontSize: 14 },
  stats: { flexDirection: "row", borderWidth: 2, marginTop: 14 },
  stat: { flex: 1, paddingVertical: 8, paddingHorizontal: 10 },
  statN: { fontFamily: FONTS.display, fontSize: 26, lineHeight: 28 },
  statLabel: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 16 },
  labelDeva: { lineHeight: 20 },
  empty: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 16 },
  month: { fontFamily: FONTS.textHeavy, fontSize: 13, lineHeight: 18, marginTop: 18, marginBottom: 2 },
  row: { borderBottomWidth: 1.5, paddingBottom: 10 },
  rowMain: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 10, minHeight: 44 },
  thumb: { width: 46, height: 68, borderWidth: 1.5, overflow: "hidden" },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: FONTS.displayBold, fontSize: 18, lineHeight: 21 },
  rowTitleDeva: { lineHeight: 27 },
  rowSub: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18 },
  rowSubDeva: { lineHeight: 22 },
  tag: { alignSelf: "flex-start", borderWidth: 1.5, paddingHorizontal: 6, marginTop: 4 },
  tagText: { fontFamily: FONTS.textHeavy, fontSize: 11, lineHeight: 17 },
  sent: { fontFamily: FONTS.textBold, fontSize: 13, lineHeight: 18, marginTop: 6, marginLeft: 58 },
  unsent: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 6, marginLeft: 58 },
  sendBtn: { minHeight: 30, borderWidth: 2, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  sendText: { fontFamily: FONTS.textBold, fontSize: 13, lineHeight: 18 },
});
