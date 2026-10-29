import { router } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Text } from "~/kit/Text";
import { PALETTE, prayersFor, RIVERS, setupContent, type GhatId } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { waterWord } from "~/copy/rivers";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { GHAT_PLATES } from "~/patra/sources";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { setupHref, useSetupMode, useSheet } from "~/setup/sheet";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { Dot, Frame } from "~/ui/Onboarding";

/* The water: the six as choices, each with its ghat's plate, the river's name
   in sindoor, the ghat and the city, and how it runs today when the feed has
   today's figure (the usual-flow line when it has not). The chosen one sinks
   with a sindoor face. */

export default function WaterScreen() {
  const lang = useLang();
  const k = useTokens();
  const copy = t(ONBOARDING, lang);
  const mode = useSetupMode();
  const water = useSheet((s) => s.water);
  const prayerId = useSheet((s) => s.prayerId);
  const update = useSheet((s) => s.update);
  const { feed, cached } = useRivers();
  const [today] = useState(() => istToday());
  const hi = lang === "hi";

  const choose = (id: GhatId) => {
    // A prayer kept from another water stays only when this water offers it too.
    const keeps = prayerId !== null && prayersFor(id).some((p) => p.id === prayerId);
    update({ water: id, prayerId: keeps ? prayerId : null });
  };

  return (
    <Frame
      step="water"
      title={setupContent[lang].water.label}
      press={<Press label={copy.next} disabled={!water} onPress={() => router.push(setupHref(mode, "sheet"))} />}
    >
      {RIVERS.map((r) => {
        const slug = r.slug as GhatId;
        const word = waterWord(readingFor(feed, cached, slug, today), lang);
        const chosen = water === slug;
        return (
          <Press
            key={slug}
            variant="choice"
            chosen={chosen}
            label={`${r.river[lang]}, ${r.ghat[lang]}, ${r.city[lang]}${hi ? "। " : ". "}${word.text}`}
            onPress={() => choose(slug)}
          >
            {(ink) => (
              <View style={styles.row}>
                <View style={[styles.plate, { borderRightColor: k.ink, backgroundColor: PALETTE.day.paper }]}>
                  <Image accessibilityIgnoresInvertColors source={GHAT_PLATES[slug]} resizeMode="cover" style={styles.plateImage} />
                </View>
                <View style={styles.words}>
                  <Text style={[styles.river, hi && styles.riverDeva, { color: chosen ? ink : k.sindoor }]}>{r.river[lang]}</Text>
                  <Text style={[styles.place, hi && styles.placeDeva, { color: chosen ? ink : k.ink2 }]}>
                    {r.ghat[lang]}, {r.city[lang]}
                  </Text>
                  <View style={styles.state}>
                    {word.today ? <Dot color={chosen ? ink : k.sindoor} size={7} /> : null}
                    <Text style={[styles.word, hi && styles.wordDeva, { color: ink }]}>{word.text}</Text>
                  </View>
                </View>
              </View>
            )}
          </Press>
        );
      })}
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flex: 1, minHeight: 96 },
  // A print: it stays on day paper in both schemes, as on a river's screen.
  plate: { width: 96, borderRightWidth: 2, overflow: "hidden" },
  // Sized outright: a bundled picture on the web otherwise keeps its own pixel size.
  plateImage: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  words: { flex: 1, paddingVertical: 10, paddingHorizontal: 14, justifyContent: "center" },
  river: { fontFamily: FONTS.displayBold, fontSize: 21, lineHeight: 26 },
  riverDeva: { lineHeight: 32 },
  place: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20 },
  placeDeva: { lineHeight: 24 },
  state: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  word: { fontFamily: FONTS.textBold, fontSize: 13, lineHeight: 18 },
  wordDeva: { lineHeight: 22 },
});
