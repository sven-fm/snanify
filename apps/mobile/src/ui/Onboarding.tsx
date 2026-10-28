import { forwardRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Capitals } from "~/kit/Capitals";
import { useLang } from "~/i18n/lang";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The frame every first-open screen shares: one column, the headline in tight
   capitals, a short hint, the fields, and the one press at the foot where the
   thumb rests. See DESIGNSYSTEM.md, "/begin, sign-in and setup". */

export function Frame({
  title,
  hint,
  children,
  press,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  press: ReactNode;
}) {
  const k = useTokens();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: k.paper }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.column, { paddingTop: insets.top + 24 }]}
      >
        <Capitals size={32}>{title}</Capitals>
        {hint ? <Small>{hint}</Small> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 16, borderTopColor: k.rule }]}>{press}</View>
    </KeyboardAvoidingView>
  );
}

/** A small label above a field or a list of choices. */
export function Label({ children }: { children: string }) {
  const k = useTokens();
  return <Text style={[styles.label, { color: k.ink }]}>{children}</Text>;
}

/** Quiet text in ink-2: a hint, a counter. */
export function Small({ children }: { children: string }) {
  const k = useTokens();
  const lang = useLang();
  return <Text style={[styles.small, lang === "hi" && styles.smallDeva, { color: k.ink2 }]}>{children}</Text>;
}

/** A text field on a 2px rule that turns sindoor while it has the cursor. */
export const Field = forwardRef<TextInputInstance, TextInputProps>(function Field({ style, onFocus, onBlur, ...rest }, ref) {
  const k = useTokens();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={k.ink2}
      selectionColor={k.sindoor}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.field, { color: k.ink, borderBottomColor: focused ? k.sindoor : k.ink }, style]}
      {...rest}
    />
  );
});

/** A quiet link: sindoor text, 44 points tall, a tint under the thumb. */
export function QuietLink({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const k = useTokens();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { backgroundColor: k.paper2 }, disabled && styles.dim]}
    >
      <Text style={[styles.linkText, { color: k.sindoor, textDecorationColor: k.sindoor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { paddingHorizontal: 16, paddingBottom: 24, width: "100%", maxWidth: 448, alignSelf: "center", gap: 10 },
  body: { marginTop: 14, gap: 12 },
  foot: { paddingTop: 12, paddingHorizontal: 16, borderTopWidth: 1, width: "100%", maxWidth: 448, alignSelf: "center" },
  label: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 22, marginTop: 8 },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  smallDeva: { lineHeight: 24 },
  field: { fontFamily: FONTS.text, fontSize: 17, minHeight: 48, paddingVertical: 10, borderBottomWidth: 2 },
  link: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4, marginLeft: -4 },
  linkText: { fontFamily: FONTS.textBold, fontSize: 15, textDecorationLine: "underline" },
  dim: { opacity: 0.6 },
});
