import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { TRACK } from "~/copy/track";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { useDevice } from "~/store/device";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { flush, touchDevice } from "~/track/track";
import { Frame } from "~/ui/Onboarding";

/* The consent question: shown once, after the first snan's reminder screen,
   where the intake says the law asks it. Until it is answered the device record
   goes out as "denied". Allow is the sindoor press; the basics answer is a
   press of the same size and the same reach, on paper. */

/** Whether the question is due: the intake asked for it and the person has not answered. */
export function consentDue(): boolean {
  const { consentRequired, consent } = useDevice.getState();
  return consentRequired === true && consent === null;
}

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export function ConsentScreen() {
  const k = useTokens();
  const lang = useLang();
  const copy = t(TRACK, lang).consent;
  const hi = lang === "hi";

  const answer = (consent: "granted" | "denied") => {
    useDevice.getState().setConsent(consent);
    // The server learns the answer even when no event is waiting.
    touchDevice();
    flush().catch((e: unknown) => console.warn("track: not sent", e));
    leave();
  };

  return (
    <Frame
      title={copy.title}
      press={
        <View style={styles.foot}>
          <View style={styles.press}>
            <Press label={copy.allow} onPress={() => answer("granted")} />
          </View>
          <View style={styles.press}>
            <Press variant="choice" label={copy.needed} onPress={() => answer("denied")} />
          </View>
        </View>
      }
    >
      <Text style={[styles.line, hi && styles.deva, { color: k.ink }]}>{copy.line}</Text>
      <Text style={[styles.line, hi && styles.deva, { color: k.ink2 }]}>{copy.kept}</Text>
      <Text style={[styles.line, hi && styles.deva, { color: k.ink2 }]}>{copy.basics}</Text>
    </Frame>
  );
}

const styles = StyleSheet.create({
  foot: { gap: 4 },
  press: { marginRight: 6, marginBottom: 6 },
  line: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 24 },
  deva: { lineHeight: 28 },
});
