import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Lang } from "@/shared/app";
import { AccountSettings } from "~/account/settings";
import { SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Press } from "~/kit/Press";
import { useSettings, type ThemeChoice } from "~/store/settings";
import { useTokens } from "~/theme/tokens";
import { Label, QuietLink } from "~/ui/Onboarding";

/* Settings, from the gear on the Snan tab: day or night, the language, the sheet, the
   reminders, the account while someone is signed in, and the privacy page. */

const PRIVACY: Record<Lang, string> = {
  en: "https://www.snanify.com/privacy",
  hi: "https://www.snanify.com/hi/privacy",
};

export default function SettingsScreen() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const copy = SNAN[lang].settings;
  const chosen = useSettings((s) => s.lang);
  const setLang = useSettings((s) => s.setLang);
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);

  const themes: { value: ThemeChoice; label: string }[] = [
    { value: null, label: copy.followPhoneScheme },
    { value: "light", label: copy.day },
    { value: "dark", label: copy.night },
  ];

  const options: { value: Lang | null; label: string }[] = [
    { value: null, label: copy.followPhone },
    { value: "en", label: "English" },
    { value: "hi", label: "हिन्दी" },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: k.paper }}
      contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
    >
      <QuietLink label={`‹ ${copy.back}`} onPress={() => router.back()} />
      <Capitals size={32}>{copy.title}</Capitals>

      <Label>{copy.appearance}</Label>
      <View style={styles.choices}>
        {themes.map((o) => (
          <Press
            key={String(o.value)}
            variant="choice"
            chosen={theme === o.value}
            label={o.label}
            onPress={() => setTheme(o.value)}
          />
        ))}
      </View>

      <Label>{copy.language}</Label>
      <View style={styles.choices}>
        {options.map((o) => (
          <Press
            key={o.label}
            variant="choice"
            chosen={chosen === o.value}
            label={o.label}
            onPress={() => setLang(o.value)}
          />
        ))}
      </View>

      <Label>{copy.sheet}</Label>
      <QuietLink label={copy.editSheet} onPress={() => router.push("/edit/place")} />

      <Label>{copy.reminders}</Label>
      <QuietLink label={copy.remindersLink} onPress={() => router.navigate("/muhurat")} />

      <AccountSettings />

      <Label>{copy.privacy}</Label>
      <QuietLink label="snanify.com/privacy" onPress={() => void WebBrowser.openBrowserAsync(PRIVACY[lang])} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { paddingHorizontal: 16, gap: 10, width: "100%", maxWidth: 448, alignSelf: "center" },
  choices: { gap: 12, marginRight: 3 },
});
