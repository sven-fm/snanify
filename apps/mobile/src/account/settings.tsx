import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAccountManage } from "~/account/manage";
import { ACCOUNT } from "~/copy/account";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { Press } from "~/kit/Press";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { Label, QuietLink, Small } from "~/ui/Onboarding";

/* The signed-in account in settings: who it is, a quiet way to sign out and
   a sindoor way to delete it, which opens the confirm screen. The confirm
   screen says what leaves the server and what stays on the phone, with one
   press and one quiet way back. */

export function AccountSettings() {
  const lang = useLang();
  const copy = ACCOUNT[lang].settings;
  const account = useAccountManage();
  if (!account.available || !account.signedIn) return null;
  const who = account.email ?? (account.provider ? copy.via.replace("{provider}", account.provider) : null);
  return (
    <>
      <Label>{copy.label}</Label>
      {who ? <Small>{who}</Small> : null}
      <QuietLink label={copy.signOut} tone="ink" onPress={account.signOut} />
      <QuietLink label={copy.remove} onPress={() => router.push("/delete-account")} />
    </>
  );
}

export function DeleteAccount() {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const insets = useSafeAreaInsets();
  const copy = ACCOUNT[lang].remove;
  const account = useAccountManage();
  const leaving = useRef(false);
  const present = account.available && account.signedIn;

  // Reached signed out, or signed out from elsewhere: there is no account here to delete.
  useEffect(() => {
    if (!present && !leaving.current) {
      leaving.current = true;
      router.back();
    }
  }, [present]);

  const confirm = async () => {
    if (!(await account.remove()) || leaving.current) return;
    leaving.current = true;
    router.back();
  };

  const keep = () => {
    account.keep();
    router.back();
  };

  if (!present) return null;
  return (
    <ScrollView
      style={{ backgroundColor: k.paper }}
      contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
    >
      <Capitals size={32}>{copy.title}</Capitals>
      <Text style={[styles.body, hi && styles.deva, { color: k.ink }]}>{copy.goes}</Text>
      <Text style={[styles.body, hi && styles.deva, { color: k.ink }]}>{copy.stays}</Text>
      <View style={styles.press}>
        <Press label={copy.confirm} disabled={account.busy} onPress={() => void confirm()} />
      </View>
      {account.failed ? <Text style={[styles.body, hi && styles.deva, { color: k.sindoor }]}>{copy.failed}</Text> : null}
      <QuietLink label={copy.keep} tone="ink" disabled={account.busy} onPress={keep} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { paddingHorizontal: 16, gap: 12, width: "100%", maxWidth: 448, alignSelf: "center" },
  body: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 23 },
  deva: { lineHeight: 28 },
  press: { marginTop: 12, marginRight: 6, marginBottom: 6 },
});
