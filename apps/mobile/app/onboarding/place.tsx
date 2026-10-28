import * as Location from "expo-location";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import type { TextInputInstance } from "react-native";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { placeFromCity, placeFromGps } from "~/place/nearest";
import { searchCities } from "~/place/search";
import { setupHref, useSetupMode, useSheet } from "~/setup/sheet";
import { Field, Frame, Label, QuietLink, Small } from "~/ui/Onboarding";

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

  return (
    <Frame
      title={copy.place.title}
      hint={copy.place.hint}
      press={<Press label={copy.next} disabled={!place} onPress={() => router.push(setupHref(mode, "water"))} />}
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
          chosen={place?.citySlug === city.slug && place.source === "city"}
          label={[city.name[lang], city.region?.[lang] ?? city.country[lang]].join(", ")}
          onPress={() => update({ place: placeFromCity(city, lang) })}
        />
      ))}
      {place && !results.some((c) => c.slug === place.citySlug && place.source === "city") ? (
        <Press variant="choice" chosen label={place.label} onPress={() => {}} />
      ) : null}
      <QuietLink
        label={locating ? copy.place.locating : copy.place.useLocation}
        disabled={locating}
        onPress={locate}
      />
    </Frame>
  );
}
