import { describe, expect, it } from "vitest";
import { brahmaLine, muhuratFacts, nextOccasion, skyClock, placeFromCity } from "@/lib/local";
import { cityBySlug } from "@/content/cities";
import { zonePlace } from "@/lib/zone-place";

/* What a screen says once a morning's Brahma muhurat is behind it, and how a
   Hindi line names the phone's zone. */

const toronto = cityBySlug("toronto")!;
const place = { lat: toronto.lat, lon: toronto.lon };
const zone = "America/Toronto";

describe("the next occasion", () => {
  it("moves on once that morning's Brahma muhurat has ended", () => {
    const early = new Date("2026-12-20T05:00:00Z"); // midnight in Toronto, Vaikuntha Ekadashi
    const first = nextOccasion({ water: "ganga-haridwar", place, timeZone: zone, lang: "en", now: early })!;
    expect(first.ends).toBeGreaterThan(early.getTime());
    const before = nextOccasion({ water: "ganga-haridwar", place, timeZone: zone, lang: "en", now: new Date(first.ends - 60_000) })!;
    expect(before.name).toBe(first.name);
    expect(before.day).toBe(first.day);
    const after = nextOccasion({ water: "ganga-haridwar", place, timeZone: zone, lang: "en", now: new Date(first.ends) })!;
    expect(after.day).not.toBe(first.day);
    expect(after.ends).toBeGreaterThan(first.ends);
  });
});

describe("the line under Every morning", () => {
  const facts = (now: Date, lang: "en" | "hi") => muhuratFacts({ water: "ganga-haridwar", place, timeZone: zone, lang, now });

  it("says today's hour before it, and tomorrow's after", () => {
    const night = new Date("2026-12-16T08:00:00Z"); // 3 AM in Toronto
    const f = facts(night, "en");
    expect(brahmaLine(f, night, "en")).toBe(`At Brahma muhurat, ${f.brahmaToday} today`);
    const evening = new Date("2026-12-17T02:00:00Z"); // 9 PM in Toronto, the same local day
    const g = facts(evening, "en");
    expect(g.brahmaToday).toBe(f.brahmaToday);
    expect(brahmaLine(g, evening, "en")).toBe(`At Brahma muhurat, ${g.brahmaTomorrow} tomorrow`);
    expect(brahmaLine(facts(evening, "hi"), evening, "hi")).toMatch(/^ब्रह्म मुहूर्त पर, कल सुबह \d/);
  });

  it("keeps its plain words until the facts are in", () => {
    expect(brahmaLine(null, new Date(), "en")).toBe("At Brahma muhurat");
  });
});

describe("the phone's zone in Hindi", () => {
  it("is the city's or the country's Hindi name where our table has it", () => {
    expect(zonePlace("Europe/Berlin", "hi")).toBe("बर्लिन");
    expect(zonePlace("America/New_York", "hi")).toBe("न्यूयॉर्क");
    expect(zonePlace("Asia/Kuwait", "hi")).toBe("कुवैत");
    expect(zonePlace("Asia/Kolkata", "hi")).toBe("भारत");
  });

  it("keeps the Latin name elsewhere, and on every sheet", () => {
    expect(zonePlace("America/Argentina/Buenos_Aires", "hi")).toBe("Buenos Aires");
    expect(zonePlace("Europe/Berlin")).toBe("Berlin");
  });

  it("reaches the line about the phone's clock", () => {
    const sky = skyClock(placeFromCity(toronto, "hi"), "Europe/Berlin", new Date("2026-12-16T12:00:00Z"), "hi");
    expect(sky.awayIn).toBe("बर्लिन");
  });
});
