import * as Location from "expo-location";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { StyleSheet, View, type TextInputInstance } from "react-native";
import { Text } from "~/kit/Text";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { chosenCity, placeFromCity, placeFromGps, placeLabel, placeLine } from "~/place/nearest";
import { searchCities } from "~/place/search";
import { setupHref, useSetupMode, useSheet } from "~/setup/sheet";
import { FONTS } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";
import { trackOnce } from "~/track/track";
import { Dot, Field, Frame, Label, QuietLink, Small } from "~/ui/Onboarding";

/** The chosen place as a plain line: the bindu, its name, and where it came from. */
function Chosen({ name, sub }: { name: string; sub?: string }) {
  const k = useTokens();
  const hi = useLang() === "hi";
  return (
    <View style={styles.chosen} accessibilityRole="text">
      <View style={styles.bindu}>
        <Dot color={k.sindoor} />
      </View>
      <View style={styles.chosenText}>
        <Text style={[styles.name, hi && styles.nameDeva, { color: k.ink }]}>{name}</Text>
        {sub ? <Small>{sub}</Small> : null}
      </View>
    </View>
  );
}

/** A fix that takes longer than this gives way to the search field. */
const FIX_TIMEOUT_MS = 15_000;

async function fix(): Promise<{ lat: number; lon: number } | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) return null;
    const at = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
      new Promise<null>((done) => setTimeout(() => done(null), FIX_TIMEOUT_MS)),
    ]);
    return at ? { lat: at.coords.latitude, lon: at.coords.longitude } : null;
  } catch {
    // Location services off, or a browser that keeps the fix to itself.
    return null;
  }
}

export default function PlaceScreen() {
  const lang = useLang();
  const copy = t(ONBOARDING, lang);
  const mode = useSetupMode();
  const place = useSheet((s) => s.place);
  const update = useSheet((s) => s.update);
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [refused, setRefused] = useState(false);
  const field = useRef<TextInputInstance>(null);
  const results = useMemo(() => searchCities(query, lang), [query, lang]);

  const locate = async () => {
    setLocating(true);
    const at = await fix();
    setLocating(false);
    if (at) {
      setRefused(false);
      setQuery("");
      update({ place: placeFromGps(at.lat, at.lon, lang) });
    } else {
      // Refused or unavailable: the search field takes over, cursor in it.
      setRefused(true);
      field.current?.focus();
    }
  };

  const next = () => {
    // Once per install, however often the person comes back to this screen.
    if (mode === "first" && place) trackOnce("location_set", { source: place.source });
    router.push(setupHref(mode, "water"));
  };

  return (
    <Frame
      step="place"
      title={copy.place.title}
      hint={copy.place.hint}
      press={<Press label={copy.next} disabled={!place} onPress={next} />}
    >
      <Label>{copy.place.label}</Label>
      <Field
        ref={field}
        value={query}
        onChangeText={setQuery}
        placeholder={copy.place.placeholder}
        autoCorrect={false}
        autoCapitalize="words"
        returnKeyType="search"
        accessibilityLabel={copy.place.label}
      />
      {refused && !query ? <Small>{copy.place.typeInstead}</Small> : null}
      {query.trim() && results.length === 0 ? <Small>{copy.place.nearest}</Small> : null}
      {results.map((city) => (
        <Press
          key={city.slug}
          variant="choice"
          chosen={chosenCity(place, city)}
          label={[city.name[lang], city.region?.[lang] ?? city.country[lang]].join(", ")}
          // A fix that already took this city's name keeps its own, closer coordinates.
          onPress={() => (chosenCity(place, city) ? undefined : update({ place: placeFromCity(city, lang) }))}
        />
      ))}
      {place && placeLine(place, results) ? (
        <Chosen name={placeLabel(place, lang)} sub={place.source === "gps" ? copy.place.fromLocation : undefined} />
      ) : null}
      <QuietLink
        label={locating ? copy.place.locating : copy.place.useLocation}
        disabled={locating}
        onPress={locate}
      />
    </Frame>
  );
}

const styles = StyleSheet.create({
  chosen: { flexDirection: "row", gap: 12, minHeight: 44, alignItems: "flex-start", paddingTop: 4 },
  bindu: { height: 26, justifyContent: "center" },
  chosenText: { flexShrink: 1 },
  name: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 26 },
  nameDeva: { lineHeight: 32 },
});
