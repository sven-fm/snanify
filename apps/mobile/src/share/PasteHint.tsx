import { Platform, StyleSheet } from "react-native";
import { SHARE } from "~/copy/share";
import { useLang } from "~/i18n/lang";
import { Text } from "~/kit/Text";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* Under a share press on the iPhone: WhatsApp there takes the picture alone
   (src/share/share.ts), so the line waits on the clipboard and this says how
   to set it under the picture. Android's WhatsApp takes both, so it shows
   nothing there. */
export function PasteHint() {
  const k = useTokens();
  const lang = useLang();
  if (Platform.OS !== "ios") return null;
  return <Text style={[styles.hint, lang === "hi" && styles.deva, { color: k.ink2 }]}>{SHARE[lang].paste}</Text>;
}

const styles = StyleSheet.create({
  hint: { fontFamily: FONTS.text, fontSize: 12, lineHeight: 17, marginTop: 14, marginRight: 6 },
  deva: { lineHeight: 21 },
});
