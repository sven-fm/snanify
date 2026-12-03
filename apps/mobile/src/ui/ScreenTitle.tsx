import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TABS, type TabKey } from "~/i18n/copy";
import { t, useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/** A tab's screen for now: its name as the one display headline, in tight capitals. */
export function ScreenTitle({ tab }: { tab: TabKey }) {
  const insets = useSafeAreaInsets();
  const lang = useLang();
  const k = useTokens();

  return (
    <View style={[styles.screen, { backgroundColor: k.paper, paddingTop: insets.top + 24 }]}>
      <Text style={[styles.headline, lang === "hi" ? styles.deva : styles.latin, { color: k.ink }]}>
        {t(TABS, lang)[tab]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  headline: { fontFamily: FONTS.display, fontSize: 34, textTransform: "uppercase" },
  // Devanagari needs its own leading, and has no case to tighten.
  latin: { lineHeight: 34 * 0.95, letterSpacing: -0.34 },
  deva: { lineHeight: 34 * 1.22, letterSpacing: 0 },
});
