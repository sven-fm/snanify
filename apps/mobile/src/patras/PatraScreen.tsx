import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Text } from "~/kit/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGhat } from "@/shared/app";
import { PATRAS } from "~/copy/patras";
import { SNAN } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { WhatsAppGlyph } from "~/kit/WhatsAppGlyph";
import { drawEntryImage, sheetUri, shown } from "~/patra/draw";
import { PasteHint } from "~/share/PasteHint";
import { dayLabel } from "~/patras/group";
import { sendEntry } from "~/patras/send";
import { usePatras } from "~/store/patras";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { QuietLink } from "~/ui/Onboarding";

/* One kept sheet: the full image, then the person's own sankalp in Eczar under
   it (theirs only, never on the shared image), then Share now. A sheet whose
   image is not kept yet, or whose file has gone, is drawn on opening. */

export default function PatraScreen() {
  const k = useTokens();
  const lang = useLang();
  const hi = lang === "hi";
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { day } = useLocalSearchParams<{ day: string }>();
  const entry = usePatras((s) => s.entries.find((e) => e.day === day));
  const copy = PATRAS[lang];
  const [failed, setFailed] = useState(false);

  const uri = entry ? sheetUri(entry) : null;
  const missingImage = !!entry && !uri;
  useEffect(() => {
    if (!entry || !missingImage) return;
    drawEntryImage(entry).catch((e: unknown) => {
      console.warn("patra: the sheet was not drawn", e);
      setFailed(true);
    });
    // Drawing keys on the day alone; the entry changes when the image lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry?.day, missingImage]);

  const column = Math.min(width, 448) - 32;
  const river = entry ? (getGhat(entry.water)?.river[lang] ?? "") : "";

  return (
    <View style={[styles.screen, { backgroundColor: k.paper }]}>
      <ScrollView contentContainerStyle={[styles.column, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
        <QuietLink label={`‹ ${copy.sheet.back}`} onPress={() => router.back()} />
        {!entry ? (
          <Text style={[styles.note, hi && styles.deva, { color: k.ink2 }]}>{copy.sheet.missing}</Text>
        ) : (
          <>
            <Text style={[styles.title, hi && styles.titleDeva, { color: k.ink }]}>{`${dayLabel(entry.day, lang)}, ${river}`}</Text>
            <View style={[styles.sheet, { width: column, height: (column * 4) / 3, borderColor: k.ink, backgroundColor: k.paper3 }]}>
              {uri ? (
                <Image testID="patra-sheet" source={{ uri: shown(uri, entry.day) ?? uri }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityIgnoresInvertColors />
              ) : (
                <Text style={[styles.note, hi && styles.deva, styles.drawing, { color: k.ink2 }]}>{failed ? copy.sheet.drawFailed : copy.sheet.preparing}</Text>
              )}
            </View>
            {entry.sankalp ? (
              <View style={styles.words}>
                <Text style={[styles.wordsKey, hi && styles.deva, { color: k.ink2 }]}>{copy.sheet.yourWords}</Text>
                <Text style={[styles.sankalp, hi && styles.sankalpDeva, { color: k.ink }]}>{entry.sankalp}</Text>
              </View>
            ) : null}
            <View style={styles.press}>
              <Press variant="share" label={SNAN[lang].share} leadingIcon={<WhatsAppGlyph color={k.onMarigold} />} onPress={() => sendEntry(entry, lang)} />
              <PasteHint />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { paddingHorizontal: 16, width: "100%", maxWidth: 448, alignSelf: "center" },
  title: { fontFamily: FONTS.displayBold, fontSize: 24, lineHeight: 28, marginTop: 8, marginBottom: 12 },
  titleDeva: { lineHeight: 34 },
  sheet: { borderWidth: 2, alignSelf: "center", overflow: "hidden", justifyContent: "center" },
  drawing: { textAlign: "center", paddingHorizontal: 16 },
  note: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, marginTop: 16 },
  deva: { lineHeight: 24 },
  words: { marginTop: 20 },
  wordsKey: { fontFamily: FONTS.textBold, fontSize: 12, lineHeight: 16 },
  sankalp: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 28, marginTop: 4 },
  sankalpDeva: { lineHeight: 34 },
  press: { marginTop: 24, marginRight: 6 },
});
