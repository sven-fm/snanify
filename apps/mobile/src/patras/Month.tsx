import { StyleSheet, View } from "react-native";
import { PATRAS } from "~/copy/patras";
import { useLang } from "~/i18n/lang";
import { Text } from "~/kit/Text";
import { monthWeeks } from "~/patras/chain";
import { monthName } from "~/patras/group";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* This month on the Patras tab, under the counts: the weekday initials, Sunday
   first, over seven columns of small squares. A day with a Patra is filled
   sindoor, today stands outlined in ink, every other day of the month is paper
   with an ink rule. Seven 26pt squares with 6 between take 218pt of the 358
   column; six weeks at most stand 26 * 6 + 6 * 5 = 186pt under the initials. */

const SQUARE = 26;
const GAP = 6;

export function Month({ days, today }: { days: ReadonlySet<string>; today: string }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const copy = PATRAS[lang];
  const weeks = monthWeeks(today);
  const month = today.slice(0, 7);
  const n = [...days].filter((d) => d.startsWith(month)).length;
  const label = (n === 1 ? copy.monthOne : copy.month).replace("{month}", monthName(today, lang)).replace("{n}", String(n));

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.grid}>
      <View style={styles.row}>
        {copy.weekdays.map((w, i) => (
          <Text key={i} style={[styles.initial, hi && styles.initialDeva, { color: k.ink2 }]}>
            {w}
          </Text>
        ))}
      </View>
      {weeks.map((week, i) => (
        <View key={i} style={styles.row}>
          {week.map((day, j) => {
            if (!day) return <View key={j} style={styles.square} />;
            const done = days.has(day);
            const isToday = day === today;
            return (
              <View
                key={day}
                testID={done ? "month-done" : "month-open"}
                style={[
                  styles.square,
                  styles.day,
                  isToday && styles.today,
                  { backgroundColor: done ? k.sindoor : k.paper, borderColor: isToday ? k.ink : done ? k.sindoor : k.rule },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { marginTop: 14, gap: GAP },
  row: { flexDirection: "row", gap: GAP },
  square: { width: SQUARE, height: SQUARE },
  day: { borderWidth: 1 },
  today: { borderWidth: 2 },
  initial: { width: SQUARE, textAlign: "center", fontFamily: FONTS.textBold, fontSize: 11, lineHeight: 14 },
  initialDeva: { lineHeight: 17 },
});
