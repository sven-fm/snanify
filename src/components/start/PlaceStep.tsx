"use client";

import { useMemo, useRef, useState } from "react";
import { ONBOARDING } from "@/content/app";
import { chosenCity, cityLabel, placeFieldText, placeFromCity, placeFromGps, searchCities } from "@/lib/local";
import type { StepProps } from "./StartFlow";
import { Choice, Field, Frame, Press, QuietLink, Small } from "./StepLine";

/* The place, a port of apps/mobile/app/onboarding/place.tsx: the search
   field over the listed cities, and the quiet "Use my location". A refusal,
   or a fix that takes too long, hands the cursor to the field. */

const FIX_TIMEOUT_MS = 10_000;

function fix(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((done) => {
    const geo = typeof navigator !== "undefined" ? navigator.geolocation : undefined;
    if (!geo) return done(null);
    try {
      geo.getCurrentPosition(
        (at) => done({ lat: at.coords.latitude, lon: at.coords.longitude }),
        () => done(null),
        { enableHighAccuracy: false, timeout: FIX_TIMEOUT_MS, maximumAge: 600_000 },
      );
    } catch {
      done(null);
    }
  });
}

export function PlaceStep({ lang, sheet, update, next, back }: StepProps) {
  const copy = ONBOARDING[lang];
  const place = sheet.place;
  // The field holds the chosen place once it is picked: the one sign of a choice.
  const [query, setQuery] = useState(() => (place ? placeFieldText(place, lang) : ""));
  const [locating, setLocating] = useState(false);
  const [refused, setRefused] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const settled = place !== null && query === placeFieldText(place, lang);
  const results = useMemo(() => (settled ? [] : searchCities(query, lang)), [settled, query, lang]);

  const type = (text: string) => {
    setQuery(text);
    // Typing over a chosen place clears it: Next waits for a pick.
    if (place && text !== placeFieldText(place, lang)) update({ place: null });
  };

  const pick = (city: (typeof results)[number]) => {
    // A fix that already took this city's name keeps its own, closer coordinates.
    const chosen = place && chosenCity(place, city) ? place : placeFromCity(city, lang);
    if (chosen !== place) update({ place: chosen });
    setQuery(placeFieldText(chosen, lang));
    field.current?.blur();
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
      setRefused(true);
      field.current?.focus();
    }
  };

  return (
    <Frame
      step="place"
      lang={lang}
      title={copy.place.title}
      hint={copy.place.hint}
      back={back}
      press={<Press label={copy.next} disabled={!place} onPress={next} />}
    >
      <Field
        ref={field}
        type="text"
        value={query}
        onChange={(e) => type(e.target.value)}
        onFocus={(e) => {
          if (settled) e.target.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results[0]) {
            e.preventDefault();
            pick(results[0]);
          }
        }}
        placeholder={copy.place.placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="search"
        aria-label={copy.place.label}
      />
      {refused && !query ? <Small lang={lang}>{copy.place.typeInstead}</Small> : null}
      {query.trim() && !settled && results.length === 0 ? <Small lang={lang}>{copy.place.nearest}</Small> : null}
      {settled && place?.source === "gps" ? <Small lang={lang}>{copy.place.fromLocation}</Small> : null}
      {results.map((city) => (
        <Choice key={city.slug} chosen={false} label={cityLabel(city, lang)} onPress={() => pick(city)} />
      ))}
      <QuietLink label={locating ? copy.place.locating : copy.place.useLocation} disabled={locating} onPress={locate} />
    </Frame>
  );
}
