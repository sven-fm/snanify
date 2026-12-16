import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AppState, Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGhat, zonePlace } from "@/shared/app";
import { fill } from "~/copy/reminders";
import { MUHURAT } from "~/copy/muhurat";
import { PANCHANG } from "~/copy/panchang";
import { TABS } from "~/i18n/copy";
import { t, useLang } from "~/i18n/lang";
import { Arrive } from "~/kit/Arrive";
import { Capitals } from "~/kit/Capitals";
import { Toggle } from "~/kit/Toggle";
import { useDeferred } from "~/reminders/deferred";
import { muhuratFacts } from "~/reminders/facts";
import { useNextOccasion } from "~/reminders/next";
import { askForReminders, refreshReminders, remindersAllowed, remindersCanAsk } from "~/reminders/schedule";
import { phoneZone } from "~/sitting/useSitting";
import { useSkyClock } from "~/store/skyClock";
import { localDay } from "~/store/day";
import { useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { NextCard } from "~/ui/NextCard";
import { sayClock, TimePick } from "~/ui/TimePick";

/* The Muhurat tab: settings, not a calendar. The next occasion for the person's
   river on a marigold card (it opens the coming days), then the five switches
   that decide every reminder the app sends. A change is saved at once and the
   reminders are planned again (useReminderSchedule, in the root layout, watches
   the settings). */

function Row({
  index,
  title,
  children,
  value,
  onChange,
}: {
  /** Its place down the screen, for the entrance. */
  index: number;
  title: string;
  children: ReactNode;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  const k = useTokens();
  const hi = useLang() === "hi";
  return (
    <Arrive index={index} style={styles.row}>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, hi && styles.rowTitleDeva, { color: k.ink }]}>{title}</Text>
        {children}
      </View>
      <Toggle label={title} value={value} onChange={onChange} />
    </Arrive>
  );
}

function Sub({ children }: { children: string }) {
  const k = useTokens();
  const hi = useLang() === "hi";
  return <Text style={[styles.sub, hi && styles.subDeva, { color: k.ink2 }]}>{children}</Text>;
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  const k = useTokens();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { backgroundColor: k.paper2 }]}
    >
      <Text style={[styles.linkText, { color: k.sindoor }]}>{label}</Text>
    </Pressable>
  );
}

export default function MuhuratScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const copy = MUHURAT[lang];
  const water = useProfile((s) => s.water);
  const place = useProfile((s) => s.place);
  const reminders = useSettings((s) => s.reminders);
  const setReminders = useSettings((s) => s.setReminders);
  const [picking, setPicking] = useState(false);
  const hi = lang === "hi";

  // The day this screen speaks of: taken again whenever the tab comes into view or the app returns.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") setNow(new Date());
    });
    return () => sub.remove();
  }, []);

  // Whether the phone lets the app remind: read again with the day, so coming back from the phone's settings shows it.
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    remindersAllowed()
      .then((ok) => live && setAllowed(ok))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [now]);
  const allow = async () => {
    try {
      // Read before the question: a phone that has stopped asking answers "refused" at once.
      const asks = await remindersCanAsk();
      const ok = await askForReminders();
      setAllowed(ok);
      if (ok) await refreshReminders();
      // The phone asked and the person answered: their answer stands, and the button stays.
      // Where it asks no second time, its own settings page is the way.
      else if (!asks) await Linking.openSettings();
    } catch (e: unknown) {
      console.warn("reminders: the phone was not asked", e);
    }
  };

  // The reminders ring on the phone, so this tab's own times stay on the phone's clock;
  // the card says the sky's hour as the Snan tab does, on the chosen city's.
  const zone = phoneZone();
  const sky = useSkyClock(now);
  const input = water && place ? { water, place, timeZone: zone, lang, now } : null;
  const occasion = useNextOccasion(water && place ? { water, place, timeZone: sky.zone, lang, now } : null);
  const key = input ? [input.water, input.place.lat, input.place.lon, zone, lang, localDay(now, zone)].join("|") : null;
  const facts = useDeferred(key, () => (input ? muhuratFacts(input) : null));

  const ghat = water ? getGhat(water) : undefined;
  if (!water || !place || !ghat) return null;

  const fixed = reminders.dailyAt === "brahma" ? null : reminders.dailyAt;
  const daily = fixed
    ? fill(copy.daily.fixed, { time: sayClock(fixed, lang) })
    : facts?.brahmaToday
      ? fill(copy.daily.brahma, { time: facts.brahmaToday })
      : copy.daily.brahmaNoTime;
  const names = (list: string[] | undefined, fallback: string) => (list && list.length > 0 ? list.join(", ") : fallback);

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView contentContainerStyle={[styles.column, { paddingTop: insets.top + 24, paddingBottom: 24 }]}>
        <Capitals size={36}>{t(TABS, lang).muhurat}</Capitals>
        <Text style={[styles.intro, hi && styles.subDeva, { color: k.ink2 }]}>{fill(copy.intro, { city: zonePlace(zone) })}</Text>
        <Link label={PANCHANG[lang].link} onPress={() => router.push("/panchang")} />
        <Link label={copy.upcoming.link} onPress={() => router.push("/upcoming")} />

        {occasion ? (
          <Arrive index={0}>
            <NextCard
              river={ghat.river[lang]}
              occasion={occasion}
              onPress={() => router.push("/upcoming")}
              // The intro above is on the phone's clock; the card names the city whose clock it keeps.
              note={sky.awayIn ? fill(PANCHANG[lang].introAway, { city: sky.city }) : undefined}
            />
          </Arrive>
        ) : null}

        <Text style={[styles.section, { color: k.ink }]}>{copy.remind}</Text>

        {/* The switches below are on from the start; with notifications blocked nothing would ever arrive, so the tab says so. */}
        {allowed === false ? (
          <View style={[styles.allow, { borderColor: k.ink }]}>
            <Text style={[styles.sub, hi && styles.subDeva, { color: k.ink }]}>{copy.allow.line}</Text>
            <Link label={copy.allow.press} onPress={allow} />
          </View>
        ) : null}

        <Row index={1} title={copy.daily.title} value={reminders.daily} onChange={(daily) => setReminders({ daily })}>
          <Sub>{daily}</Sub>
          {reminders.daily ? (
            <View style={styles.links}>
              <Link label={fixed ? copy.daily.change : copy.daily.pick} onPress={() => setPicking((p) => !p)} />
              {fixed ? <Link label={copy.daily.useBrahma} onPress={() => (setPicking(false), setReminders({ dailyAt: "brahma" }))} /> : null}
            </View>
          ) : null}
          {reminders.daily && picking ? (
            <TimePick
              value={fixed ?? { hour: 5, minute: 30 }}
              onChange={(dailyAt) => setReminders({ dailyAt })}
              onClose={() => setPicking(false)}
            />
          ) : null}
        </Row>
        <Row index={2} title={copy.river.title} value={reminders.riverDays} onChange={(riverDays) => setReminders({ riverDays })}>
          <Sub>{names(facts?.riverNames, copy.river.fallback)}</Sub>
        </Row>
        <Row index={3} title={copy.moon.title} value={reminders.moon} onChange={(moon) => setReminders({ moon })}>
          <Sub>{copy.moon.line}</Sub>
        </Row>
        <Row index={4} title={copy.ekadashi.title} value={reminders.ekadashi} onChange={(ekadashi) => setReminders({ ekadashi })}>
          <Sub>{facts?.nextEkadashi ? fill(copy.ekadashi.lineNext, { day: facts.nextEkadashi }) : copy.ekadashi.line}</Sub>
        </Row>
        <Row index={5} title={copy.festivals.title} value={reminders.festivals} onChange={(festivals) => setReminders({ festivals })}>
          <Sub>{names(facts?.festivalNames, copy.festivals.fallback)}</Sub>
        </Row>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  intro: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 10 },
  allow: { borderWidth: 1.5, paddingHorizontal: 10, paddingTop: 8, marginTop: 6, marginBottom: 6 },
  section: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 22, marginTop: 22, marginBottom: 2 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 14, paddingVertical: 12 },
  rowText: { flex: 1 },
  rowTitle: { fontFamily: FONTS.displayBold, fontSize: 19, lineHeight: 23 },
  rowTitleDeva: { lineHeight: 28 },
  sub: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18, marginTop: 2 },
  subDeva: { lineHeight: 22 },
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: 14 },
  link: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4, marginLeft: -4 },
  linkText: { fontFamily: FONTS.textBold, fontSize: 13, textDecorationLine: "underline" },
});
