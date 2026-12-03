import { useMemo, useState } from "react";
import { readTithi, type GhatId } from "@/shared/app";
import { useLang } from "~/i18n/lang";
import { patraModel } from "~/patra/model";
import { PatraCanvas } from "~/patra/PatraCanvas";
import { istToday, readingFor } from "~/rivers/feed";
import { useRivers } from "~/rivers/useRivers";
import { phoneZone } from "~/sitting/useSitting";
import { tithiNames } from "~/sitting/tithi";
import { localDay } from "~/store/day";
import type { PatraEntry } from "~/store/patras";
import type { Profile } from "~/store/profile";

/* This morning's sheet as it would be, drawn live from what the setup holds:
   the sheet step shows it beside the names, so each name lands on the sheet as
   it is typed. Today's date, tithi and reading; no morning badge, as on a first
   morning. The painter is the one that writes the shared PNG. */

export function Specimen({
  water,
  names,
  prayerId,
  photoUri,
  place,
  width,
}: Pick<Profile, "names" | "prayerId" | "photoUri" | "place"> & { water: GhatId; width: number }) {
  const lang = useLang();
  const { feed, cached } = useRivers();
  // The morning is fixed when the screen opens, so typing redraws the names only.
  const [now] = useState(() => new Date());
  const [zone] = useState(phoneZone);
  const [tithi] = useState(() => tithiNames(readTithi(now)));
  const reading = readingFor(feed, cached, water, istToday(now), now).reading;

  const model = useMemo(() => {
    const entry: PatraEntry = {
      day: localDay(now, zone),
      water,
      madeAt: now.toISOString(),
      timeZone: zone,
      morningNo: 1,
      tithi,
      occasion: null,
      reading,
      imageUri: null,
      shared: false,
      sankalp: "",
    };
    return patraModel({ entry, profile: { place, water, prayerId, names, photoUri, sankalp: "" }, lang, now });
  }, [now, zone, tithi, water, reading, place, prayerId, names, photoUri, lang]);

  return <PatraCanvas model={model} width={width} />;
}
