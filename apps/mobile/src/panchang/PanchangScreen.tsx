import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PANCHANG } from "~/copy/panchang";
import { fill } from "~/copy/reminders";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Text } from "~/kit/Text";
import { occasionOn, panchangKept, panchangKey, weekFrom, type DayPanchang } from "~/panchang/facts";
import { Moon } from "~/panchang/Moon";
import { clockOn, litWords, nakshatraWords, sayLongDay, stepWords, tithiUntil, tithiWords } from "~/panchang/words";
import { placeLabel } from "~/place/nearest";
import { useDeferred } from "~/reminders/deferred";
import { sayTime } from "~/reminders/next";
import { phoneZone } from "~/sitting/useSitting";
import { useProfile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* The day's panchang at the person's place: today and the next six days on a
   stepper, then ruled rows, every time on the person's own clock. The sky is
   the site's own code (src/lib/sky.ts, src/lib/city-day.ts), read at sunrise.
   A day's reading is worked out after the frame, so the screen draws at once;
   today's comes from the Snan tab's card, already kept. */

type Row = { key: string; label: string; value: string; sub?: string | null; moon?: DayPanchang["moon"] };

function rowsOf(p: DayPanchang, zone: string, lang: "en" | "hi"): Row[] {
  const c = PANCHANG[lang];
  const time = (at: Date) => clockOn(at, p.day, zone, lang);
  const nak = nakshatraWords(p, zone, lang);
  const rows: Row[] = [
    { key: "tithi", label: c.rows.tithi, value: tithiWords(p, lang), sub: [c.paksha[p.tithi.paksha], tithiUntil(p, zone, lang)].filter(Boolean).join(", ") },
    { key: "nakshatra", label: c.rows.nakshatra, value: nak.value, sub: nak.sub },
    { key: "sunrise", label: c.rows.sunrise, value: p.sunrise ? sayTime(p.sunrise, zone, lang) : c.sunDown },
    ...(p.sunset ? [{ key: "sunset", label: c.rows.sunset, value: sayTime(p.sunset, zone, lang) }] : []),
    ...(p.brahma ? [{ key: "brahma", label: c.rows.brahma, value: fill(c.window, { from: time(p.brahma.start), to: time(p.brahma.end) }) }] : []),
    ...(p.moonrise ? [{ key: "moonrise", label: c.rows.moonrise, value: sayTime(p.moonrise, zone, lang) }] : []),
    ...(p.moonset ? [{ key: "moonset", label: c.rows.moonset, value: sayTime(p.moonset, zone, lang) }] : []),
    { key: "moon", label: c.rows.moon, value: c.phases[p.moon.phase], sub: litWords(p, lang), moon: p.moon },
  ];
  return rows;
}

function Step({ day, chosen, today, onPress }: { day: string; chosen: boolean; today: boolean; onPress: () => void }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const w = stepWords(day, lang);
  const label = `${sayLongDay(day, lang)}${today ? `, ${PANCHANG[lang].today}` : ""}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: chosen }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        { borderColor: k.ink, backgroundColor: chosen ? (pressed ? k.haldi : k.marigold) : pressed ? k.paper2 : k.paper },
      ]}
    >
      <Text style={[styles.stepDay, hi && styles.stepDayDeva, { color: chosen ? k.onMarigold : k.ink2 }]}>{w.weekday}</Text>
      <Text style={[styles.stepDate, { color: chosen ? k.onMarigold : k.ink }]}>{w.date}</Text>
    </Pressable>
  );
}

export default function PanchangScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const c = PANCHANG[lang];
  const hi = lang === "hi";
  const water = useProfile((s) => s.water);
  const place = useProfile((s) => s.place);
  const zone = phoneZone();
  const [now] = useState(() => new Date());
  const week = weekFrom(now, zone);
  const [day, setDay] = useState(week[0]);

  const input = place ? { place: { lat: place.lat, lon: place.lon }, timeZone: zone, day } : null;
  const p = useDeferred(input ? panchangKey(input) : null, () => (input ? panchangKept(input) : null));
  const occasion = useDeferred(water ? `${water}|${day}` : null, () => (water ? occasionOn(water, day, now) : null));

  if (!place) return null;
  const rows = p && p.day === day ? rowsOf(p, zone, lang) : null;

  return (
    <ScrollView
      style={{ backgroundColor: k.paper }}
      contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
    >
      <QuietLink label={`‹ ${c.back}`} onPress={() => router.back()} />
      <Capitals size={32}>{c.title}</Capitals>
      <Text style={[styles.date, hi && styles.dateDeva, { color: k.ink }]}>{sayLongDay(day, lang)}</Text>
      <Text style={[styles.intro, hi && styles.deva, { color: k.ink2 }]}>{fill(c.intro, { city: placeLabel(place, lang) })}</Text>

      <View style={styles.week}>
        {week.map((d, i) => (
          <Step key={d} day={d} chosen={d === day} today={i === 0} onPress={() => setDay(d)} />
        ))}
      </View>

      {occasion ? (
        <Arrive index={0} style={[styles.tag, { backgroundColor: k.marigold, borderColor: k.ink }]}>
          <Text style={[styles.tagKey, hi && styles.tagKeyDeva, { color: k.onMarigold }]}>{c.rows.occasion}</Text>
          <Text style={[styles.tagName, hi && styles.tagNameDeva, { color: k.onMarigold }]}>{occasion[lang]}</Text>
        </Arrive>
      ) : null}

      {rows ? (
        <Arrive key={day} index={1}>
          {rows.map((r) => (
            <View key={r.key} style={[styles.row, { borderBottomColor: k.rule }]}>
              <Text style={[styles.label, hi && styles.labelDeva, { color: k.ink }]}>{r.label}</Text>
              <View style={styles.rowText}>
                <Text style={[styles.value, hi && styles.valueDeva, { color: k.ink }]}>{r.value}</Text>
                {r.sub ? <Text style={[styles.sub, hi && styles.subDeva, { color: k.ink2 }]}>{r.sub}</Text> : null}
              </View>
              {r.moon ? <Moon illumination={r.moon.illumination} waxing={r.moon.waxing} size={40} /> : null}
            </View>
          ))}
          <Text style={[styles.sub, hi && styles.subDeva, { color: k.ink2, marginTop: 10 }]}>
            {p && p.sunrise ? c.readAtSunrise : c.readAtNoon}
          </Text>
        </Arrive>
      ) : null}

      {/* SHARE SLOT: the day's panchang as an image (workstream F) puts its share press here. Nothing renders here yet. */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { paddingHorizontal: 16, gap: 10, width: "100%", maxWidth: 448, alignSelf: "center" },
  date: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 22 },
  dateDeva: { lineHeight: 26 },
  intro: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  week: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  step: { width: 44, height: 44, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  stepDay: { fontFamily: FONTS.text, fontSize: 10, lineHeight: 13 },
  stepDayDeva: { lineHeight: 15 },
  stepDate: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 19 },
  tag: { borderWidth: 2, paddingVertical: 8, paddingHorizontal: 12, marginTop: 4 },
  tagKey: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  tagKeyDeva: { lineHeight: 21 },
  tagName: { fontFamily: FONTS.display, fontSize: 20, lineHeight: 24 },
  tagNameDeva: { lineHeight: 28 },
  // The site's ruled rows: the label in Eczar on the left, the reading on the person's clock beside it.
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderBottomWidth: 1.5, paddingVertical: 12 },
  label: { width: 146, fontFamily: FONTS.displayBold, fontSize: 17, lineHeight: 22 },
  labelDeva: { lineHeight: 27 },
  rowText: { flex: 1 },
  value: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 22 },
  valueDeva: { lineHeight: 26 },
  sub: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18 },
  subDeva: { lineHeight: 22 },
});
