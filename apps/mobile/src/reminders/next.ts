import { useEffect, useRef, useState } from "react";
import { localDay, nextOccasion, type NextOccasion, type NextOccasionInput } from "@/shared/app";

/* The next occasion moved to src/lib/local/next.ts, one definition for the
   phone and the site. This file keeps the app's import path and the hook. */

export { sayDay, sayTime, nextOccasion, type NextOccasion, type NextOccasionInput } from "@/shared/app";

/**
 * `nextOccasion` for a screen, computed after the frame: the first reading of a
 * day in India works out weeks of the sky, and the screen draws before it. Null
 * until it is in, so the card simply appears. Once the morning it names has had its
 * Brahma muhurat, it is read again and the card moves to the next day.
 */
export function useNextOccasion(input: NextOccasionInput | null): NextOccasion | null {
  const [found, setFound] = useState<{ key: string; value: NextOccasion | null } | null>(null);
  // The end of the last window the clock has passed: part of the key, so the reading is made again.
  const [after, setAfter] = useState(0);
  const key = input
    ? [input.water, input.place.lat, input.place.lon, input.timeZone, input.lang, localDay(input.now, input.timeZone), after].join("|")
    : "";
  const ends = found && found.key === key ? (found.value?.ends ?? 0) : 0;
  const passed = input !== null && ends > 0 && input.now.getTime() >= ends;
  useEffect(() => {
    if (passed) setAfter(ends);
  }, [passed, ends]);
  const latest = useRef(input);
  latest.current = input;
  useEffect(() => {
    if (!key) return;
    const id = setTimeout(() => {
      const now = latest.current;
      if (now) setFound({ key, value: nextOccasion(now) });
    }, 0);
    return () => clearTimeout(id);
  }, [key]);
  return found && found.key === key ? found.value : null;
}
