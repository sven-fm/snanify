// One real day's panchang for the Play screenshot, from the site's own sky code (the same
// functions the app's Panchang screen calls through src/shared/app.ts): London, 3 December
// 2026, the day feed.json was read. Writes panchang-day.json beside this file; play.mjs
// reads it. Every value is computed, none typed in.
//
//   npx tsx apps/mobile/store/screens/panchang-day.mts
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CITIES, cityDay, moonEvents, readNakshatra, readPhase, sayClockAt } from "../../../../src/shared/app";

const HERE = dirname(fileURLToPath(import.meta.url));
const DAY = "2026-12-03";
const city = CITIES.find((c) => c.slug === "london");
if (!city) throw new Error("london is missing from CITIES");

// Each time in both editions, as the app says it: "5:39 AM", "सुबह 5:39".
const clock = (d: Date | null) => (d ? { en: sayClockAt(d, city.zone, "en"), hi: sayClockAt(d, city.zone, "hi") } : null);
const localDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: city.zone }).format(d);

const sun = cityDay(city, new Date(`${DAY}T12:00:00Z`));
if (!sun || sun.date !== DAY) throw new Error("no sunrise on the day");
const nak = readNakshatra(sun.sunrise);
const phase = readPhase(sun.sunrise);
const moon = moonEvents(new Date(`${DAY}T00:00:00Z`), { lat: city.lat, lon: city.lon, elevationM: 0 });
const onDay = (iso: string | null) => (iso && localDay(new Date(iso)) === DAY ? new Date(iso) : null);

const out = {
  city: city.name,
  day: DAY,
  zone: city.zone,
  tithi: { name: sun.tithi.name, paksha: sun.tithi.paksha, until: clock(sun.tithi.endsAt ? new Date(sun.tithi.endsAt) : null) },
  nakshatra: { name: nak.nakshatra.name, pada: nak.pada, boundary: nak.boundary },
  sunrise: clock(sun.sunrise),
  sunset: clock(sun.sunset),
  brahma: [clock(sun.brahma.start), clock(sun.brahma.end)],
  moonrise: moon.status === "computed" ? clock(onDay(moon.rise)) : null,
  moonset: moon.status === "computed" ? clock(onDay(moon.set)) : null,
  moon: { phase: phase.name, lit: Math.round(phase.illumination * 100) },
};
writeFileSync(join(HERE, "panchang-day.json"), JSON.stringify(out, null, 2) + "\n");
console.log(out);
