import { router, type Href } from "expo-router";
import { useMemo } from "react";
import { Pressable, SectionList, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGhat } from "@/shared/app";
import { PATRAS } from "~/copy/patras";
import { SNAN } from "~/copy/snan";
import { TABS } from "~/i18n/copy";
import { t, useLang, type Lang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { QuietLink } from "~/ui/Onboarding";
import { SettingsCog } from "~/ui/SettingsCog";
import { useAccountActions } from "~/account/actions";
import { AccountCard } from "~/account/card";
import { Thumb } from "~/patra/Thumb";
import { chain } from "~/patras/chain";
import { counts, dayLabel, groupByMonth } from "~/patras/group";
import { Month } from "~/patras/Month";
import { sendEntry } from "~/patras/send";
import { phoneZone } from "~/sitting/useSitting";
import { localDay } from "~/store/day";
import { usePatras, type PatraEntry } from "~/store/patras";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The Patras tab: a dated shelf. The save card (src/account/card.tsx) leads while nobody is signed in,
   then the counts and this month, then the months newest first, as sections of a list
   that mounts only the rows on screen. Each row is the sheet's thumbnail (a
   216 by 384 PNG kept beside it; the full sheet loads only on its own screen),
   the day and the water, the tithi, a marigold tag on an occasion, and the
   share state: "Sent" in teal, or "Ready to send" with a small Send. Under the
   counts, with "in a row" among them from two mornings, sits this month's grid
   (src/patras/Month.tsx). A row
   whose thumbnail is missing draws its sheet again, one row at a time. */

const SIDE = 16;

/** The counts, and a fourth cell for the mornings in a row from two: four cells of 89pt at 390 wide, each label on one line in both languages. */
function Stats({ entries, run }: { entries: PatraEntry[]; run: number }) {
  const k = useTokens();
  const lang = useLang();
  const labels = PATRAS[lang].stats;
  const c = counts(entries);
  const cells = [
    { n: c.mornings, label: labels.mornings },
    { n: c.waters, label: labels.waters },
    { n: c.sent, label: labels.sent },
    ...(run >= 2 ? [{ n: run, label: labels.inARow }] : []),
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

function Row({ entry, lang }: { entry: PatraEntry; lang: Lang }) {
  const k = useTokens();
  const hi = lang === "hi";
  const copy = PATRAS[lang];
  const river = getGhat(entry.water)?.river[lang] ?? "";
  const title = `${dayLabel(entry.day, lang)}, ${river}`;
  const occasion = entry.occasion?.[lang];
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={() => router.push(`/patra/${entry.day}` as Href)}
        style={({ pressed }) => [styles.rowMain, pressed && { backgroundColor: k.paper2 }]}
      >
        <Thumb entry={entry} width={46} />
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
  const sections = useMemo(() => groupByMonth(entries, lang).map((g) => ({ title: g.month, data: g.entries })), [entries, lang]);
  const copy = PATRAS[lang];
  const account = useAccountActions();
  const today = localDay(new Date(), phoneZone());
  const days = useMemo(() => new Set(entries.map((e) => e.day)), [entries]);
  const run = useMemo(() => chain(entries, today).run, [entries, today]);

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.day}
        stickySectionHeadersEnabled={false}
        initialNumToRender={8}
        contentContainerStyle={[styles.column, { paddingTop: insets.top + 24, paddingBottom: 24 }]}
        ListHeaderComponent={
          <>
            <View style={styles.head}>
              <View style={styles.headTitle}>
                <Capitals size={34}>{t(TABS, lang).patras}</Capitals>
              </View>
              <SettingsCog />
            </View>
            <Arrive index={0}>
              <AccountCard mornings={entries.length} actions={account} />
            </Arrive>
            <Arrive index={1}>
              {entries.length > 0 ? (
                <>
                  <Stats entries={entries} run={run} />
                  <Month days={days} today={today} />
                  <Text style={[styles.legend, lang === "hi" && styles.rowSubDeva, { color: k.ink2 }]}>{copy.legend}</Text>
                </>
              ) : (
                <>
                  <Text style={[styles.empty, lang === "hi" && styles.rowSubDeva, { color: k.ink2 }]}>{copy.empty}</Text>
                  {/* An empty page still says what to do next. */}
                  <QuietLink label={SNAN[lang].tab.begin} onPress={() => router.push("/sitting")} />
                </>
              )}
            </Arrive>
          </>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.month, lang === "hi" && styles.labelDeva, { color: k.ink2 }]}>{section.title}</Text>
        )}
        renderItem={({ item, index }) => (
          <Arrive index={index + 2}>
            <Row entry={item} lang={lang} />
          </Arrive>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  headTitle: { flex: 1, minWidth: 0 },
  screen: { flex: 1 },
  column: { paddingHorizontal: SIDE, width: "100%", maxWidth: 448, alignSelf: "center" },
  stats: { flexDirection: "row", borderWidth: 2, marginTop: 14 },
  stat: { flex: 1, paddingVertical: 8, paddingHorizontal: 10 },
  statN: { fontFamily: FONTS.display, fontSize: 26, lineHeight: 28 },
  statLabel: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 16 },
  labelDeva: { lineHeight: 20 },
  legend: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18, marginTop: 8 },
  empty: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 16 },
  month: { fontFamily: FONTS.textHeavy, fontSize: 13, lineHeight: 18, marginTop: 18, marginBottom: 2 },
  row: { paddingBottom: 10 },
  rowMain: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 10, minHeight: 44 },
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
