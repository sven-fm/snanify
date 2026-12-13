import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* One choice of a few, on one ruled row: square cells in an ink frame, the
   chosen one filled sindoor with white on it, as the chosen press is. Settings
   uses it where three stacked presses would push the rest off the screen. */

export function Segments<T extends string | null>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  /** What the row chooses, for a screen reader. */
  label: string;
}) {
  const k = useTokens();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.row, { borderColor: k.ink }]}>
      {options.map((o, i) => {
        const chosen = o.value === value;
        return (
          <Pressable
            key={o.label}
            accessibilityRole="radio"
            accessibilityState={{ selected: chosen }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              styles.cell,
              i > 0 && { borderLeftWidth: 2, borderLeftColor: k.ink },
              { backgroundColor: chosen ? k.sindoor : pressed ? k.paper2 : k.paper },
            ]}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.text, { color: chosen ? "#ffffff" : k.ink }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", borderWidth: 2 },
  cell: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  text: { fontFamily: FONTS.textBold, fontSize: 14, lineHeight: 22 },
});
