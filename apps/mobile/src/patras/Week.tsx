import { StyleSheet, View } from "react-native";
import { PATRAS } from "~/copy/patras";
import { inARowLine, SNAN, todayMakesLine, tomorrowMakesLine } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Text } from "~/kit/Text";
import { weekday, type Chain } from "~/patras/chain";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The week on the Snan tab: seven small squares for the last seven days ending
   today, each with its weekday's initial under it. A day with a Patra is filled
   sindoor; today stands outlined in ink until its snan is done; the other days
   are paper with an ink rule. Beside them one or two short lines: the run from
   two mornings ("6 mornings in a row."), and before today's snan, while the run
   is live, what today makes ("Today makes 7."); once today is done, what
   tomorrow makes ("Tomorrow makes 8."). 22pt squares and a 14pt initial
   (17pt in Hindi) under them: 39pt, 42pt in Hindi; the two lines run to 40pt
   (48pt in Hindi), so the strip stands 44 to 48pt tall. Seven squares at 22
   with 4 between take 178pt; the lines keep the other 168 of the 358 column. */

const SQUARE = 22;
const GAP = 4;

export function Week({ chain }: { chain: Chain }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const initials = PATRAS[lang].weekdays;
  const lines: string[] = [];
  if (chain.run >= 2) lines.push(inARowLine(chain.run, lang));
  if (!chain.todayDone && chain.run >= 1) lines.push(todayMakesLine(chain.run + 1, lang));
  if (chain.todayDone) lines.push(tomorrowMakesLine(chain.run + 1, lang));
  const done = chain.week.filter((d) => d.done).length;

  return (
    <View style={styles.strip}>
      <View accessible accessibilityRole="image" accessibilityLabel={SNAN[lang].tab.week.replace("{n}", String(done))} style={styles.days}>
        {chain.week.map((d, i) => {
          const today = i === chain.week.length - 1;
          const fill = d.done ? { backgroundColor: k.sindoor, borderColor: k.sindoor } : { backgroundColor: k.paper, borderColor: today ? k.ink : k.rule };
          return (
            <View key={d.day} style={styles.day}>
              <View testID={d.done ? "week-done" : "week-open"} style={[styles.square, today && !d.done && styles.today, fill]} />
              <Text style={[styles.initial, hi && styles.initialDeva, { color: today ? k.ink : k.ink2 }]}>{initials[weekday(d.day)]}</Text>
            </View>
          );
        })}
      </View>
      {lines.length > 0 ? (
        <View style={styles.lines}>
          {lines.map((line) => (
            <Text key={line} style={[styles.line, hi && styles.lineDeva, { color: k.ink }]}>
              {line}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44, marginTop: 16 },
  days: { flexDirection: "row", gap: GAP },
  day: { alignItems: "center", gap: 3 },
  square: { width: SQUARE, height: SQUARE, borderWidth: 1 },
  today: { borderWidth: 2 },
  initial: { fontFamily: FONTS.textBold, fontSize: 11, lineHeight: 14 },
  initialDeva: { lineHeight: 17 },
  lines: { flex: 1, minWidth: 0 },
  line: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  lineDeva: { lineHeight: 24 },
});
