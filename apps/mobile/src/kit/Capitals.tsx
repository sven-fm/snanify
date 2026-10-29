import { StyleSheet } from "react-native";
import { Text } from "~/kit/Text";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The one display headline per screen: Eczar 800 in tight capitals. Hindi has
   no case and needs its own leading. `accent` is a phrase inside the headline
   (the river's name) set in sindoor. */

export function Capitals({ children, accent, size = 34 }: { children: string; accent?: string; size?: number }) {
  const k = useTokens();
  const lang = useLang();
  const at = accent ? children.indexOf(accent) : -1;
  const parts =
    accent && at >= 0
      ? [children.slice(0, at), accent, children.slice(at + accent.length)]
      : [children, "", ""];

  return (
    <Text
      accessibilityRole="header"
      style={[
        styles.base,
        lang === "hi"
          ? { fontSize: size, lineHeight: size * 1.22 }
          : { fontSize: size, lineHeight: size * 0.95, letterSpacing: -0.01 * size, textTransform: "uppercase" },
        { color: k.ink },
      ]}
    >
      {parts[0]}
      {parts[1] ? <Text style={{ color: k.sindoor }}>{parts[1]}</Text> : null}
      {parts[2]}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: FONTS.display },
});
