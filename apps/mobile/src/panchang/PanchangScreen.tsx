import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CITIES, getGhat } from "@/shared/app";
import { PANCHANG } from "~/copy/panchang";
import { fill } from "~/copy/reminders";
import { useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Press } from "~/kit/Press";
import { Text } from "~/kit/Text";
import { WhatsAppGlyph } from "~/kit/WhatsAppGlyph";
import { panchangCardModel, weekdayOf } from "~/panchang/card/model";
import { occasionOn, panchangKept, panchangKey, weekFrom, type DayPanchang } from "~/panchang/facts";
import { Moon } from "~/panchang/Moon";
import { clockOn, litWords, nakshatraWords, sayLongDay, stepWords, tithiUntil, tithiWords } from "~/panchang/words";
import { placeLabel } from "~/place/nearest";
import { useDeferred } from "~/reminders/deferred";
import { sayTime } from "~/reminders/next";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { sharePanchang } from "~/share/share";
import { useSkyClock } from "~/store/skyClock";
import { useDevice } from "~/store/device";
import { useProfile, type Profile } from "~/store/profile";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* The day's panchang at the person's place: today and the next six days on a
   stepper, then ruled rows, every time on the person's own clock. The sky is
   the site's own code (src/lib/sky.ts, src/lib/city-day.ts), read at sunrise.
   A day's reading is worked out after the frame, so the screen draws at once;
   today's comes from the Snan tab's card, already kept. The share press is
   pinned under the rows: it draws the chosen day as an image and sends it
   with one line, today's with the river's live figure. */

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

/** The city's name for the card and its line: a listed city, a place typed by name, or none for a far fix. */
function cardCity(place: NonNullable<Profile["place"]>, lang: "en" | "hi"): string | null {
  const city = place.citySlug ? CITIES.find((c) => c.slug === place.citySlug) : undefined;
  if (city) return city.name[lang];
  return place.source === "gps" ? null : place.label || null;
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
  const [now] = useState(() => new Date());
  const sky = useSkyClock(now);
  const zone = sky.zone;
  const week = weekFrom(now, zone);
  const [day, setDay] = useState(week[0]);

  const input = place ? { place: { lat: place.lat, lon: place.lon }, timeZone: zone, day } : null;
  const p = useDeferred(input ? panchangKey(input) : null, () => (input ? panchangKept(input) : null));
  const occasion = useDeferred(water ? `${water}|${day}` : null, () => (water ? occasionOn(water, day, now) : null));
  const { feed, cached } = useRivers();
  // One draw at a time: the ref holds the press as soon as it fires, the state shows it.
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);

  if (!place) return null;
  const rows = p && p.day === day ? rowsOf(p, zone, lang) : null;
  const isToday = day === week[0];
  const ready = !!p && p.day === day;
  const sendLabel = busy ? c.sending : isToday ? c.sendToday : fill(c.sendDay, { weekday: weekdayOf(day, lang) });

  const send = () => {
    if (sending.current || !p || p.day !== day) return;
    sending.current = true;
    setBusy(true);
    const ghat = water ? getGhat(water) : undefined;
    const river =
      water && ghat ? { name: ghat.river[lang], city: ghat.city[lang], reading: readingFor(feed, cached, water, istToday(new Date())) } : null;
    const model = panchangCardModel({ p, zone, lang, today: isToday, city: cardCity(place, lang), occasion: occasion ? occasion[lang] : null, river });
    sharePanchang(model, useDevice.getState().id)
      .catch((e: unknown) => console.warn("share: the panchang did not open", e))
      .finally(() => {
        sending.current = false;
        setBusy(false);
      });
  };

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: 24 }]}
      >
        <QuietLink label={`‹ ${c.back}`} onPress={() => router.back()} />
        <Capitals size={32}>{c.title}</Capitals>
        <Text style={[styles.date, hi && styles.dateDeva, { color: k.ink }]}>{sayLongDay(day, lang)}</Text>
        <Text style={[styles.intro, hi && styles.deva, { color: k.ink2 }]}>{fill(sky.awayIn ? c.introAway : c.intro, { city: placeLabel(place, lang) })}</Text>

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
              <View key={r.key} style={styles.row}>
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
      </ScrollView>
      {/* The share press, pinned at the foot so it stays in reach whatever the day's rows. */}
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.press}>
          <Press
            variant="share"
            label={sendLabel}
            leadingIcon={<WhatsAppGlyph color={k.onMarigold} />}
            disabled={busy || !ready}
            onPress={send}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  foot: { paddingTop: 12, paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  press: { marginRight: 6, marginBottom: 6 },
  column: { paddingHorizontal: 16, gap: 10, width: "100%", maxWidth: 448, alignSelf: "center" },
  date: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 22 },
  dateDeva: { lineHeight: 26 },
  intro: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  deva: { lineHeight: 24 },
  week: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  // A square at the phone's own size; past it the day and the date need more than its 41
  // inside, so it grows taller rather than set the day on its top wall.
  step: { width: 44, minHeight: 44, paddingVertical: 2, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  stepDay: { fontFamily: FONTS.text, fontSize: 10, lineHeight: 13 },
  stepDayDeva: { lineHeight: 15 },
  stepDate: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 19 },
  tag: { borderWidth: 2, paddingVertical: 8, paddingHorizontal: 12, marginTop: 4 },
  tagKey: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  tagKeyDeva: { lineHeight: 21 },
  tagName: { fontFamily: FONTS.display, fontSize: 20, lineHeight: 24 },
  tagNameDeva: { lineHeight: 28 },
  // The site's ruled rows: the label in Eczar on the left, the reading on the person's clock beside it.
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 10 },
  label: { width: 146, fontFamily: FONTS.displayBold, fontSize: 17, lineHeight: 22 },
  labelDeva: { lineHeight: 27 },
  rowText: { flex: 1 },
  value: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 22 },
  valueDeva: { lineHeight: 26 },
  sub: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18 },
  subDeva: { lineHeight: 22 },
});
