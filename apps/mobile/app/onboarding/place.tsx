import * as Location from "expo-location";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Keyboard, type TextInputInstance } from "react-native";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { chosenCity, placeFieldText, placeFromCity, placeFromGps } from "~/place/nearest";
import { cityLabel, searchCities } from "~/place/search";
import { setupHref, useSetupMode, useSheet } from "~/setup/sheet";
import { trackOnce } from "~/track/track";
import { Field, Frame, QuietLink, Small } from "~/ui/Onboarding";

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
  // The field holds the chosen place once it is picked: the one sign of a choice.
  const [query, setQuery] = useState(() => (place ? placeFieldText(place, lang) : ""));
  const [locating, setLocating] = useState(false);
  const [refused, setRefused] = useState(false);
  const field = useRef<TextInputInstance>(null);
  const settled = place !== null && query === placeFieldText(place, lang);
  const results = useMemo(() => (settled ? [] : searchCities(query, lang)), [settled, query, lang]);

  const type = (text: string) => {
    setQuery(text);
    // Typing over a chosen place clears it: Next waits for a pick.
    if (place && text !== placeFieldText(place, lang)) update({ place: null });
  };

  const pick = (city: (typeof results)[number]) => {
    // A fix that already took this city's name keeps its own, closer coordinates.
    const chosen = chosenCity(place, city) ? place! : placeFromCity(city, lang);
    if (chosen !== place) update({ place: chosen });
    setQuery(placeFieldText(chosen, lang));
    Keyboard.dismiss();
  };

  const locate = async () => {
    setLocating(true);
    const at = await fix();
    setLocating(false);
    if (at) {
      setRefused(false);
      const found = placeFromGps(at.lat, at.lon, lang);
      update({ place: found });
      setQuery(placeFieldText(found, lang));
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
      <Field
        ref={field}
        value={query}
        onChangeText={type}
        placeholder={copy.place.placeholder}
        autoCorrect={false}
        autoCapitalize="words"
        returnKeyType="search"
        // The keyboard's own search key takes the first city in the list, for whoever never taps the list.
        onSubmitEditing={() => {
          if (!settled && results.length > 0) pick(results[0]);
        }}
        selectTextOnFocus={settled}
        accessibilityLabel={copy.place.label}
      />
      {refused && !query ? <Small>{copy.place.typeInstead}</Small> : null}
      {query.trim() && !settled && results.length === 0 ? <Small>{copy.place.nearest}</Small> : null}
      {settled && place?.source === "gps" ? <Small>{copy.place.fromLocation}</Small> : null}
      {results.map((city) => (
        <Press key={city.slug} variant="choice" label={cityLabel(city, lang)} onPress={() => pick(city)} />
      ))}
      <QuietLink
        label={locating ? copy.place.locating : copy.place.useLocation}
        disabled={locating}
        onPress={locate}
      />
    </Frame>
  );
}
