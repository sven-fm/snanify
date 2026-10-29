import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Text } from "~/kit/Text";
import { PALETTE } from "@/shared/app";
import type { AccountActions } from "~/account/actions";
import { ACCOUNT } from "~/copy/account";
import { PATRAS } from "~/copy/patras";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The account card: "Keep your mornings safe" and three doors. The email door
   opens two steps in place, the address and then the code. The Patras tab
   leads with it, and the second-session prompt carries the same card. It
   shows only while accounts are on, nobody is signed in and a morning exists. */

function Door({ label, onPress, filled, disabled }: { label: string; onPress: () => void; filled: boolean; disabled?: boolean }) {
  const k = useTokens();
  const ground = PALETTE.day.ink;
  const paper = PALETTE.day.paper;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.door,
        { borderColor: paper, backgroundColor: pressed ? k.marigold : filled ? paper : ground },
      ]}
    >
      {({ pressed }) => (
        <Text style={[styles.doorText, { color: pressed ? k.onMarigold : filled ? ground : paper }]}>{label}</Text>
      )}
    </Pressable>
  );
}

function EmailSteps({ actions }: { actions: AccountActions }) {
  const lang = useLang();
  const hi = lang === "hi";
  const copy = ACCOUNT[lang].email;
  const [value, setValue] = useState("");
  const paper = PALETTE.day.paper;
  const onCode = actions.email.stage === "code";
  const submit = () => (onCode ? actions.email.confirm(value) : actions.email.send(value));
  return (
    <View>
      {onCode ? (
        <Text style={[styles.cardLine, hi && styles.cardLineDeva, { color: PALETTE.night.ink2 }]}>
          {copy.sent.replace("{email}", actions.email.address)}
        </Text>
      ) : null}
      <TextInput
        accessibilityLabel={onCode ? copy.code : copy.address}
        placeholder={onCode ? copy.code : copy.address}
        placeholderTextColor={PALETTE.night.ink2}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={onCode ? "number-pad" : "email-address"}
        textContentType={onCode ? "oneTimeCode" : "emailAddress"}
        autoComplete={onCode ? "one-time-code" : "email"}
        style={[styles.field, { borderColor: paper, color: paper }]}
      />
      <View style={styles.doors}>
        <Door
          label={copy.back}
          filled={false}
          onPress={() => {
            setValue("");
            actions.email.close();
          }}
        />
        <Door label={onCode ? copy.confirm : copy.send} filled disabled={actions.busy || value.trim().length === 0} onPress={submit} />
      </View>
    </View>
  );
}

export function AccountCard({ mornings, actions }: { mornings: number; actions: AccountActions }) {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const copy = PATRAS[lang].account;
  if (!actions.available || actions.signedIn || mornings === 0) return null;
  const title = mornings === 1 ? copy.titleOne : copy.title.replace("{n}", String(mornings));
  // An ink block in both schemes: its ground is the day ink, its type the day paper.
  const ground = PALETTE.day.ink;
  return (
    <View style={[styles.card, { backgroundColor: ground, borderColor: k.ink }]}>
      <Text style={[styles.cardTitle, hi && styles.cardTitleDeva, { color: k.marigold }]}>{title}</Text>
      <Text style={[styles.cardLine, hi && styles.cardLineDeva, { color: PALETTE.night.ink2 }]}>{copy.line}</Text>
      {actions.email.stage === "closed" ? (
        <View style={styles.doors}>
          <Door label={copy.apple} onPress={actions.apple} filled disabled={actions.busy} />
          <Door label={copy.google} onPress={actions.google} filled disabled={actions.busy} />
          <Door label={copy.email} onPress={actions.email.open} filled={false} disabled={actions.busy} />
        </View>
      ) : (
        <EmailSteps key={actions.email.stage} actions={actions} />
      )}
      {actions.failed ? (
        <Text style={[styles.cardLine, hi && styles.cardLineDeva, styles.again, { color: k.marigold }]}>{ACCOUNT[lang].again}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, marginTop: 14, borderWidth: 2 },
  cardTitle: { fontFamily: FONTS.display, fontSize: 22, lineHeight: 25 },
  cardTitleDeva: { lineHeight: 30 },
  cardLine: { fontFamily: FONTS.text, fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 12 },
  cardLineDeva: { lineHeight: 23 },
  again: { marginTop: 10, marginBottom: 0 },
  doors: { flexDirection: "row", gap: 8 },
  door: { flex: 1, minHeight: 44, borderWidth: 2, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  doorText: { fontFamily: FONTS.textBold, fontSize: 14 },
  field: { minHeight: 44, borderWidth: 2, paddingHorizontal: 10, marginBottom: 8, fontFamily: FONTS.text, fontSize: 16 },
});
