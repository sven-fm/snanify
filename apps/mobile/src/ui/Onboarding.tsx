import { useIsFocused } from "expo-router";
import { forwardRef, useEffect, useState, type ReactNode } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import { MAX_TYPE, Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { ONBOARDING } from "~/copy/onboarding";
import { useLang } from "~/i18n/lang";
import { Capitals } from "~/kit/Capitals";
import { River } from "~/kit/River";
import { SETUP_STEPS, type SetupStep } from "~/setup/sheet";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

/* The frame the setup screens and the after-snan screen share: the step line
   (setup only), one column, the headline in tight capitals, a short hint, the
   fields, the one press, and the river below it, as on the Snan tab. The river
   takes the height the fields leave, up to its full height, so a short screen
   has no empty half; a long one scrolls over a low river. The river steps aside while the keyboard
   is up. See DESIGNSYSTEM.md, "/begin, sign-in and setup". */

/** The open ring of a step still ahead, as the site's step line draws it. */
function Ring({ color }: { color: string }) {
  return (
    <Svg width={9} height={9} viewBox="0 0 10 10">
      <Circle cx={5} cy={5} r={4.25} fill="none" stroke={color} strokeWidth={1.5} />
    </Svg>
  );
}

/** A filled dot: the bindu on the step in hand, smaller and in ink on the steps behind. */
export function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Circle cx={5} cy={5} r={5} fill={color} />
    </Svg>
  );
}

/** The site's step line with the app's four steps: the bindu on this one, rings ahead, ink dots behind. */
export function StepLine({ step }: { step: SetupStep }) {
  const k = useTokens();
  const lang = useLang();
  const copy = ONBOARDING[lang];
  const here = SETUP_STEPS.indexOf(step);
  const said = copy.stepOf
    .replace("{n}", String(here + 1))
    .replace("{total}", String(SETUP_STEPS.length))
    .replace("{step}", copy.steps[step]);
  return (
    <View accessible accessibilityLabel={said} style={styles.steps}>
      {SETUP_STEPS.map((s, i) => (
        <View key={s} style={styles.step}>
          {i === here ? <Dot color={k.sindoor} /> : i < here ? <Dot color={k.ink} size={7} /> : <Ring color={k.ink2} />}
          <Text
            style={[
              styles.stepText,
              lang === "hi" && styles.stepTextDeva,
              { color: i === here ? k.ink : k.ink2 },
              i === here && styles.stepHere,
            ]}
          >
            {copy.steps[s]}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Whether the on-screen keyboard is up. Always false where there is none. */
function useKeyboardUp(): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", () => setUp(true));
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return up;
}

export function Frame({
  step,
  title,
  hint,
  children,
  press,
}: {
  /** The setup step this screen is; the step line shows only on the four setup screens. */
  step?: SetupStep;
  title: string;
  hint?: string;
  children: ReactNode;
  press: ReactNode;
}) {
  const k = useTokens();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const typing = useKeyboardUp();
  const { height } = useWindowDimensions();
  // The river takes what the fields leave, and at least this much: less on a short phone.
  const least = (height < 800 ? 72 : 96) + insets.bottom;
  const [river, setRiver] = useState(0);
  // The rule over the press shows only while the fields run on under it.
  const [view, setView] = useState(0);
  const [content, setContent] = useState(0);
  const overflows = content > view + 1;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: k.paper }]}
      // Both phones pad: Android 15 and later draw edge to edge and no longer shrink
      // the window for the keyboard, which left Next under it on the names step.
      behavior="padding"
    >
      <ScrollView
        style={typing ? styles.fill : styles.fit}
        keyboardShouldPersistTaps="handled"
        onLayout={(e) => setView(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContent(h)}
        contentContainerStyle={[styles.column, { paddingTop: insets.top + 16 }]}
      >
        {step ? <StepLine step={step} /> : null}
        <Capitals size={32}>{title}</Capitals>
        {hint ? <Small>{hint}</Small> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      {typing ? null : <View style={styles.give} />}
      <View style={[styles.foot, { borderTopColor: overflows ? k.rule : "transparent" }, typing && styles.footTyping]}>
        {press}
      </View>
      {typing ? null : (
        <View style={[styles.river, { minHeight: least }, step ? styles.riverCapped : null]} onLayout={(e) => setRiver(Math.round(e.nativeEvent.layout.height))}>
          {focused && river > 0 ? <River height={river} /> : null}
        </View>
      )}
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
      maxFontSizeMultiplier={MAX_TYPE}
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

/** A quiet link: sindoor text unless told ink, 44 points tall, a tint under the thumb. */
export function QuietLink({
  label,
  onPress,
  disabled,
  tone = "sindoor",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Sindoor by default; ink for a link that sits beside a sindoor one. */
  tone?: "sindoor" | "ink";
}) {
  const k = useTokens();
  const color = tone === "ink" ? k.ink : k.sindoor;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { backgroundColor: k.paper2 }, disabled && styles.dim]}
    >
      <Text style={[styles.linkText, { color, textDecorationColor: color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fit: { flexGrow: 0, flexShrink: 1 },
  fill: { flexGrow: 1, flexShrink: 1 },
  // What the fields leave goes to the river first, up to its full height, and the rest above the press.
  give: { flexGrow: 1 },
  river: { flexGrow: 4, marginTop: 28 },
  // Under setup's fields the river stops at its full height; a screen with no step line (after the snan) gives it all.
  riverCapped: { maxHeight: 320 },
  footTyping: { paddingBottom: 12 },
  column: { paddingHorizontal: 16, paddingBottom: 24, width: "100%", maxWidth: 448, alignSelf: "center", gap: 8 },
  steps: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4, marginBottom: 16 },
  step: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepText: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  stepTextDeva: { lineHeight: 24 },
  stepHere: { fontFamily: FONTS.textBold },
  body: { marginTop: 16, gap: 12 },
  foot: { paddingTop: 12, paddingBottom: 16, paddingHorizontal: 16, borderTopWidth: 1, width: "100%", maxWidth: 448, alignSelf: "center" },
  label: { fontFamily: FONTS.textBold, fontSize: 15, lineHeight: 22, marginTop: 8 },
  small: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  smallDeva: { lineHeight: 24 },
  field: { fontFamily: FONTS.text, fontSize: 17, minHeight: 48, paddingVertical: 10, borderBottomWidth: 2 },
  link: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4, marginLeft: -4 },
  linkText: { fontFamily: FONTS.textBold, fontSize: 15, textDecorationLine: "underline" },
  dim: { opacity: 0.6 },
});
