import { usePathname } from "expo-router";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAccountActions } from "~/account/actions";
import { AccountCard } from "~/account/card";
import { ACCOUNT } from "~/copy/account";
import { useLang } from "~/i18n/lang";
import { useAccount } from "~/store/account";
import { usePatras } from "~/store/patras";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { useSecondSession } from "~/track/lifecycle";

/* The second visit's offer: a sheet from the foot carrying the Patras tab's
   account card, shown once, on the second day the app is opened, over a tab
   and never over the sitting. "Later" closes it for good; the card stays on
   the Patras tab. */

const TAB_PATHS = ["/", "/muhurat", "/rivers", "/patras"];

/** Whether the sheet opens: the second session, a morning kept, nobody signed in, never shown before, on a tab. */
export function promptDue(p: { available: boolean; second: boolean; seen: boolean; signedIn: boolean; mornings: number; path: string }): boolean {
  return p.available && p.second && !p.seen && !p.signedIn && p.mornings > 0 && TAB_PATHS.includes(p.path);
}

export function AccountPrompt() {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const actions = useAccountActions();
  const second = useSecondSession();
  const seen = useAccount((s) => s.promptSeen);
  const mornings = usePatras((s) => s.entries.length);
  const path = usePathname();
  const open = promptDue({ available: actions.available, second, seen, signedIn: actions.signedIn, mornings, path });
  const close = () => useAccount.getState().seePrompt();

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
      {/* The email door raises the keyboard; the sheet rides above it. */}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {/* A tap above the sheet closes it too; the Later button is the one screen readers hear. */}
        <Pressable accessible={false} style={styles.fill} onPress={close} />
        <View style={[styles.sheet, { backgroundColor: k.paper, borderTopColor: k.ink, paddingBottom: insets.bottom + 16 }]}>
          <AccountCard mornings={mornings} actions={actions} />
          <Pressable
            accessibilityRole="button"
            onPress={close}
            style={({ pressed }) => [styles.later, pressed && { backgroundColor: k.paper2 }]}
          >
            <Text style={[styles.laterText, lang === "hi" && styles.laterDeva, { color: k.ink }]}>{ACCOUNT[lang].prompt.later}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sheet: { borderTopWidth: 2, paddingHorizontal: 16, paddingTop: 2 },
  later: { minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: 8 },
  laterText: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 20 },
  laterDeva: { lineHeight: 24 },
});
