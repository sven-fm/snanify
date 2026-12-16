import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Chevron } from "~/kit/Chevron";
import type { NextOccasion } from "~/reminders/next";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The marigold card of the next occasion for the person's river: a button on
   both tabs. On the Snan tab it opens the Muhurat tab, on the Muhurat tab the
   coming days. */

/** From the first clock time on, the window holds together: a wrap moves "11:16 AM to 12:15 PM" down whole. */
const NBSP = "\u00A0";
export function keepWindow(line: string): string {
  const i = line.search(/(सुबह|दोपहर|शाम|रात|\d{1,2}:\d\d)/);
  return i < 0 ? line : line.slice(0, i) + line.slice(i).replace(/ /g, NBSP);
}

export function NextCard({ river, occasion, onPress, note }: { river: string; occasion: NextOccasion; onPress?: () => void; note?: string }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const body = (pressed: boolean) => (
    <View style={[styles.card, { backgroundColor: pressed ? k.haldi : k.marigold, borderColor: k.ink }]}>
      <View style={styles.text}>
        <Text style={[styles.key, hi && styles.keyDeva, { color: k.onMarigold }]}>{SNAN[lang].tab.comingUp.replace("{river}", river)}</Text>
        <Text style={[styles.name, hi && styles.nameDeva, { color: k.onMarigold }]}>{occasion.name}</Text>
        <Text style={[styles.when, hi && styles.keyDeva, { color: k.onMarigold }]}>
          {occasion.day}, {keepWindow(occasion.window)}
        </Text>
        {note ? <Text style={[styles.when, hi && styles.keyDeva, { color: k.onMarigold }]}>{note}</Text> : null}
      </View>
      {onPress ? <Chevron /> : null}
    </View>
  );
  if (!onPress) return body(false);
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => body(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, paddingVertical: 10, paddingHorizontal: 12, marginTop: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  text: { flex: 1 },
  key: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 17 },
  keyDeva: { lineHeight: 21 },
  name: { fontFamily: FONTS.display, fontSize: 20, lineHeight: 24 },
  nameDeva: { lineHeight: 28 },
  when: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17 },
});
