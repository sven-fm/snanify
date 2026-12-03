import { router, useLocalSearchParams } from "expo-router";
import { getGhat } from "@/shared/app";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { afterSnanWords, REMINDERS } from "~/copy/reminders";
import { useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { Toggle } from "~/kit/Toggle";
import { sayTime } from "~/reminders/next";
import { addDays, atLocal, brahmaOn } from "~/reminders/plan";
import { askForReminders, refreshReminders } from "~/reminders/schedule";
import { phoneZone } from "~/sitting/useSitting";
import { localDay } from "~/store/day";
import { useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { FONTS } from "~/theme/fonts";
import { consentDue } from "~/track/consent";
import { useTokens } from "~/theme/tokens";
import { Frame, QuietLink } from "~/ui/Onboarding";

/* Once, the daily reminder: on, at tomorrow's time on the person's own clock,
   one press that asks the phone here and only here, and a quiet way past it.
   First open asks it between the sankalp and the first snan (`?before=1`), so a
   person who sends the sheet and closes the app is already reminded; the mark
   asks it after the snan only of someone who was never asked. */

/** Before the first snan, both answers go on into the sitting. */
function begin() {
  router.replace("/sitting");
}

function leave() {
  // The consent question follows the reminders, once, where the intake says the law asks it.
  if (consentDue()) router.replace("/consent");
  else if (router.canGoBack()) router.back();
  else router.replace("/");
}

export default function AfterSnanScreen() {
  const k = useTokens();
  const lang = useLang();
  const copy = REMINDERS[lang].afterSnan;
  const place = useProfile((s) => s.place);
  const water = useProfile((s) => s.water);
  const reminders = useSettings((s) => s.reminders);
  const setReminders = useSettings((s) => s.setReminders);
  const setAsked = useSettings((s) => s.setRemindersAsked);
  const before = useLocalSearchParams<{ before?: string }>().before === "1";
  const next = before ? begin : leave;
  const [zone] = useState(phoneZone);
  const [tomorrow] = useState(() => addDays(localDay(new Date(), zone), 1));

  const fixed = reminders.dailyAt === "brahma" ? null : reminders.dailyAt;
  const at = fixed ? atLocal(tomorrow, fixed.hour, fixed.minute, zone) : place ? brahmaOn(place, zone, tomorrow)?.start : undefined;
  const time = at ? sayTime(at, zone, lang) : null;
  const river = (water ? getGhat(water)?.river[lang] : undefined) ?? "";
  const words = afterSnanWords(lang, { daily: reminders.daily, fixed: fixed !== null, time, river, before });
  const hi = lang === "hi";

  const remind = async () => {
    setAsked();
    try {
      if (await askForReminders()) await refreshReminders();
    } catch (e: unknown) {
      console.warn("reminders: the phone did not answer", e);
    }
    next();
  };

  const notNow = () => {
    setAsked();
    next();
  };

  return (
    <Frame
      title={words.title}
      hint={words.line}
      press={
        <View style={styles.foot}>
          <View style={styles.press}>
            <Press label={before ? copy.before.remind : copy.remind} onPress={() => void remind()} />
          </View>
          <QuietLink label={before ? copy.before.begin : copy.notNow} onPress={notNow} />
        </View>
      }
    >
      <View style={[styles.row, { borderColor: k.rule }]}>
        <Text style={[styles.rowLabel, hi && styles.deva, { color: k.ink }]}>{words.row}</Text>
        <Toggle value={reminders.daily} onChange={(daily) => setReminders({ daily })} label={words.row} />
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  foot: { gap: 4 },
  press: { marginRight: 6, marginBottom: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    minHeight: 56,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  rowLabel: { flex: 1, fontFamily: FONTS.textBold, fontSize: 16, lineHeight: 22 },
  deva: { lineHeight: 26 },
});
