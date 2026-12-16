import { useKeepAwake } from "expo-keep-awake";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGhat, STILLNESS, type GhatId } from "@/shared/app";
import { readingWords, sittingCopy } from "~/copy/snan";
import { useLang } from "~/i18n/lang";
import { River } from "~/kit/River";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { Breath, useBreathe } from "~/sitting/Breath";
import { Cross, NextLink, PartName, Pull, StoryBar } from "~/sitting/Frame";
import { Hold } from "~/sitting/Hold";
import { Mark } from "~/sitting/Mark";
import { Reading } from "~/sitting/Reading";
import { Stillness } from "~/sitting/Stillness";
import { useSitting } from "~/sitting/useSitting";
import { sittingWater } from "~/sitting/water";
import { shareToday } from "~/share/share";
import { shown, thumbUri } from "~/patra/draw";
import { useDevice } from "~/store/device";
import { usePatras } from "~/store/patras";
import { useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";
import { useTokens } from "~/theme/tokens";
import { consentDue } from "~/track/consent";
import { QuietLink } from "~/ui/Onboarding";

/* The sitting: five parts, three minutes, over the whole screen with no tab
   bar. Nothing to tap but Next, the hold, the share press at the mark and the
   small cross in the corner. The river sits at the foot of every part; in the
   breath it takes half the screen and breathes, in the stillness it is the
   night river on near black. Nothing sells here. */

const FOOT = 150;

export default function SittingScreen() {
  // The screen stays lit for the three minutes. A browser may refuse the lock; the sitting runs either way.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  // A river's screen may ask for its own water, for this sitting only; the profile's water is never changed.
  const { water: asked } = useLocalSearchParams<{ water?: string }>();
  const profileWater = useProfile((s) => s.water);
  const water = sittingWater(asked, profileWater);
  // The reading is fixed when the sitting opens; a feed arriving mid-sitting changes nothing.
  const { feed, cached } = useRivers();
  const [today] = useState(() =>
    water ? { water, ...readingFor(feed, cached, water, istToday()) } : null,
  );
  if (!today) return null;
  return <Sitting water={today.water} reading={today.reading} offline={today.offline} />;
}

function Sitting({
  water,
  reading,
  offline,
}: {
  water: GhatId;
  reading: ReturnType<typeof readingFor>["reading"];
  offline: boolean;
}) {
  const k = useTokens();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const names = useProfile((s) => s.names);
  const sankalp = useProfile((s) => s.sankalp);
  const { state, entry, next, holdStart, holdEnd, leave } = useSitting({ water, reading });
  /* The thumb is on the hold. The hold fills while it is down, so the part
     changes under it; the hold stays mounted, out of sight, until the thumb
     lifts. Unmounted under a finger it would never hear the lift, and the next
     touch on the screen (Next in the stillness) would be lost. */
  const [thumb, setThumb] = useState(false);
  const ghat = getGhat(water)!;
  const river = ghat.river[lang];
  const words = readingWords(reading, { river, city: ghat.city[lang] }, lang, offline);

  // The day's entry as the store holds it, so the sheet appears on the mark once it is drawn.
  const kept = usePatras((s) => (entry ? s.entries.find((e) => e.day === entry.day) : undefined));
  const sheet = kept ? shown(thumbUri(kept), kept.day) : null;

  const { phase, into, held } = state;
  const still = phase === "stillness";
  const breathing = phase === "breath";
  const marking = phase === "mark" || phase === "done";
  const skippable = phase === "reading" || breathing || still;
  const breathe = useBreathe(into, breathing);

  const exit = () => {
    leave();
    // After the first mark, the reminders are offered once, on their own screen.
    if (entry && !useSettings.getState().remindersAsked) router.replace("/after-snan");
    // Also asked here when the reminders were settled before the intake could answer.
    else if (entry && consentDue()) router.replace("/consent");
    else if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <View style={[styles.screen, { backgroundColor: still ? STILLNESS : k.paper }]}>
      {/* Near black in Day too: the clock and the battery turn light with it. */}
      <StatusBar style={still ? "light" : "auto"} />
      {/* Android's three buttons too: their bar goes dark with them. */}
      <NavigationBar style={still ? "light" : "auto"} />
      <View style={[styles.column, { paddingTop: insets.top + 12 }]}>
        <View style={styles.top}>
          <View style={styles.bar}>
            <StoryBar state={state} dark={still} />
            <PartName phase={phase} dark={still} />
          </View>
          {/* The cross goes while the mark records the morning, and comes back once it is done. */}
          {phase === "mark" ? null : <Cross onPress={exit} dark={still} />}
        </View>

        <View style={[styles.body, breathing && styles.bodyBreath]}>
          {phase === "hold" || thumb ? (
            <View
              style={phase === "hold" ? undefined : styles.lifting}
              accessibilityElementsHidden={phase !== "hold"}
              importantForAccessibility={phase === "hold" ? "auto" : "no-hide-descendants"}
            >
              <Pull key="hold">
                <Hold
                  names={names}
                  sankalp={sankalp}
                  held={held}
                  onHoldStart={() => {
                    setThumb(true);
                    holdStart();
                  }}
                  onHoldEnd={() => {
                    setThumb(false);
                    holdEnd();
                  }}
                />
              </Pull>
            </View>
          ) : null}
          <Pull key={phase === "done" ? "mark" : phase}>
            {phase === "reading" ? <Reading river={river} place={`${ghat.ghat[lang]}, ${ghat.city[lang]}`} words={words} /> : null}
            {breathing ? <Breath into={into} /> : null}
            {still ? <Stillness into={into} /> : null}
            {marking ? (
              <Mark
                into={into}
                finished={phase === "done"}
                morningNo={entry?.morningNo ?? null}
                sheet={sheet}
                onShare={() => {
                  if (entry) shareToday(entry, river, lang, useDevice.getState().id).catch((e: unknown) => console.warn("share: the sheet did not open", e));
                }}
              />
            ) : null}
          </Pull>
        </View>

        <View style={styles.nextRow}>
          {/* Always mounted, shown on the parts Next may leave: see NextLink. */}
          <NextLink onPress={next} dark={still} shown={skippable} />
          {/* The mark is done: a worded way out, for whoever reads the cross as "cancel". */}
          {phase === "done" ? <QuietLink label={sittingCopy(lang).mark.home} onPress={exit} /> : null}
        </View>
      </View>

      <View style={{ paddingBottom: insets.bottom }}>
        {focused ? (
          <River
            height={breathing ? Math.round(height * 0.5) : FOOT}
            band={words.band ?? undefined}
            night={still}
            breathe={breathing ? breathe : undefined}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, paddingHorizontal: 20, width: "100%", maxWidth: 448, alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  bar: { flex: 1, paddingTop: 16 },
  body: { flex: 1, justifyContent: "center", paddingBottom: 12 },
  // The hold after its part has ended, kept only until the thumb lifts.
  lifting: { position: "absolute", left: 0, right: 0, top: 0, opacity: 0 },
  bodyBreath: { justifyContent: "flex-end" },
  // Clear of the sun, which stands above the horizon at the river's top.
  nextRow: { minHeight: 44, marginBottom: 56 },
});
