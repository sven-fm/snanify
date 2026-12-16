import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { sayClock as shared, sayHour, type Lang } from "@/shared/app";
import { MUHURAT } from "~/copy/muhurat";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* The time for the daily reminder. The phone's own spinner on iOS and its
   dialog on Android; a browser has none, so it gets an hour and a minute you
   step with two square buttons. Every one of them is the twelve-hour clock of
   src/lib/clock.ts, whatever the phone's own 12/24 setting: Android's dialog
   is told so (`is24Hour={false}`) and wears the app's paper, ink and sindoor
   (the plugin's `timePicker` colours in app.json), and the iOS spinner is given a locale
   whose clock always has AM and PM. */

export type Clock = { hour: number; minute: number };

const pad = (n: number) => String(n).padStart(2, "0");
/** "5:30 AM", "सुबह 5:30": the shared clock. */
export const sayClock = (c: Clock, lang: Lang) => shared(c, lang);

/* The iOS wheel takes its clock from its locale, and the phone's 24-hour
   switch overrides every locale but en_US_POSIX, so the wheel is given that
   one in both editions: an hour, a minute and AM or PM, always. The line
   above the wheel says the time in the edition's own words. */
const WHEEL_LOCALE = "en_US_POSIX";

function Step({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  const k = useTokens();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.step, { borderColor: k.ink, backgroundColor: pressed ? k.paper3 : k.paper2 }]}
    >
      <Text style={[styles.stepMark, { color: k.ink }]}>{label}</Text>
    </Pressable>
  );
}

function Field({ name, value, onStep }: { name: string; value: string; onStep: (by: -1 | 1) => void }) {
  const k = useTokens();
  const lang = useLang();
  const c = MUHURAT[lang].daily;
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldName, { color: k.ink2 }]}>{name}</Text>
      <View style={styles.stepper}>
        <Step label="−" hint={`${name}, ${c.earlier}`} onPress={() => onStep(-1)} />
        <Text style={[styles.value, { color: k.ink }]}>{value}</Text>
        <Step label="+" hint={`${name}, ${c.later}`} onPress={() => onStep(1)} />
      </View>
    </View>
  );
}

export function TimePick({ value, onChange, onClose }: { value: Clock; onChange: (next: Clock) => void; onClose: () => void }) {
  const lang = useLang();
  const k = useTokens();
  const c = MUHURAT[lang].daily;
  // iOS: the wheel turns a draft; the settings, and so the reminders, change once, on Done.
  const [draft, setDraft] = useState(value);

  if (Platform.OS === "web") {
    return (
      <View style={styles.web}>
        <Field name={c.hours} value={sayHour(value.hour, lang)} onStep={(by) => onChange({ ...value, hour: (value.hour + by + 24) % 24 })} />
        <Field name={c.minutes} value={pad(value.minute)} onStep={(by) => onChange({ ...value, minute: (value.minute + by * 5 + 60) % 60 })} />
        <QuietLink label={c.done} onPress={onClose} />
      </View>
    );
  }

  return (
    <View>
      <DateTimePicker
        mode="time"
        display={Platform.OS === "ios" ? "spinner" : "default"}
        is24Hour={false}
        locale={WHEEL_LOCALE}
        // Android's dialog: its face is coloured in app.json, its two words here, in ink.
        positiveButton={{ textColor: k.ink }}
        negativeButton={{ textColor: k.ink }}
        value={new Date(2000, 0, 1, draft.hour, draft.minute)}
        onChange={(event, at) => {
          // Android's dialog closes itself, on a pick or a dismissal.
          if (Platform.OS === "android") onClose();
          if (event.type === "dismissed" || !at) return;
          const next = { hour: at.getHours(), minute: at.getMinutes() };
          if (Platform.OS === "ios") setDraft(next);
          else onChange(next);
        }}
      />
      {Platform.OS === "ios" ? <QuietLink label={c.done} onPress={() => (onChange(draft), onClose())} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  web: { gap: 6, paddingVertical: 6 },
  field: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", maxWidth: 300 },
  fieldName: { fontFamily: FONTS.text, fontSize: 13 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  step: { width: 44, height: 44, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  stepMark: { fontFamily: FONTS.textHeavy, fontSize: 20, lineHeight: 24 },
  value: { fontFamily: FONTS.displayBold, fontSize: 22, minWidth: 90, textAlign: "center" },
});
