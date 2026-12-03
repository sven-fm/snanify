import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/** The square 30pt chevron at the end of a row that opens: it says "tap me". The row carries the press state. */
export function Chevron() {
  const k = useTokens();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.box, { borderColor: k.ink, backgroundColor: k.paper }]}>
      <Text style={[styles.mark, { color: k.ink }]}>›</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 30, height: 30, borderWidth: 2, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  mark: { fontFamily: FONTS.textHeavy, fontSize: 15, lineHeight: 20 },
});
