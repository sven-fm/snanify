import { occasionOn, panchangFor, panchangKept, weekFrom } from "~/panchang/facts";
import { brahmaOn } from "~/reminders/plan";
import { localDay } from "~/store/day";

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const at = (place = TORONTO, timeZone = ZONE) => (day: string) => panchangFor({ place, timeZone, day });
const toronto = at();

describe("panchangFor", () => {
  const p = toronto("2026-12-13");

  it("reads the day's sun at the person's place, on their civil day", () => {
    expect(p.sunrise && localDay(p.sunrise, ZONE)).toBe("2026-12-13");
    expect(p.sunset && localDay(p.sunset, ZONE)).toBe("2026-12-13");
    expect(p.brahma).toEqual(brahmaOn(TORONTO, ZONE, "2026-12-13"));
    expect(p.brahma!.start < p.brahma!.end && p.brahma!.end < p.sunrise!).toBe(true);
    expect(p.sunrise! < p.sunset!).toBe(true);
  });

  it("reads the tithi, the nakshatra and the moon at sunrise, the udaya rule", () => {
    expect(p.readAt).toEqual(p.sunrise);
    expect(p.tithi).toMatchObject({ name: { en: "Panchami", hi: "पंचमी" }, paksha: "shukla", number: 5 });
    expect(p.tithi.endsAt!.getTime()).toBeGreaterThan(p.readAt.getTime());
    expect(p.nakshatra).toMatchObject({ name: { en: "Shravana", hi: "श्रवण" }, boundary: "settled", other: null });
    expect(p.moon.phase).toBe("waxing-crescent");
    expect(p.moon.waxing).toBe(true);
    expect(p.moon.illumination).toBeGreaterThan(0.1);
    expect(p.moon.illumination).toBeLessThan(0.25);
  });

  it("keeps only the moonrise and moonset that fall on the day itself", () => {
    expect(localDay(p.moonrise!, ZONE)).toBe("2026-12-13");
    expect(localDay(p.moonset!, ZONE)).toBe("2026-12-13");
    // On 1 December the moon rises after midnight, on the 2nd: the 1st has a moonset only.
    const first = toronto("2026-12-01");
    expect(first.moonrise).toBeNull();
    expect(localDay(first.moonset!, ZONE)).toBe("2026-12-01");
  });

  it("names Purnima on Kartik Purnima, the disc full", () => {
    const full = toronto("2026-11-24");
    expect(full.tithi).toMatchObject({ name: { en: "Purnima" }, paksha: "shukla", number: 15 });
    expect(full.moon.phase).toBe("purnima");
    expect(full.moon.illumination).toBeGreaterThan(0.99);
  });

  it("waxes in the bright half and wanes in the dark", () => {
    expect(toronto("2026-12-24")).toMatchObject({ tithi: { paksha: "krishna" }, moon: { waxing: false } });
  });

  it("carries the other ayanamsa's name when the nakshatra is contested", () => {
    const edge = toronto("2026-12-08");
    expect(edge.nakshatra.boundary).toBe("contested");
    expect(edge.nakshatra.name.en).toBe("Anuradha");
    expect(edge.nakshatra.other).toEqual({
      ayanamsa: { en: "Krishnamurti (KP)", hi: "कृष्णमूर्ति (के पी)" },
      name: { en: "Jyeshtha", hi: "ज्येष्ठा" },
    });
    expect(toronto("2026-12-07").nakshatra).toMatchObject({ boundary: "near-edge", other: null });
  });

  it("reads the sky at noon where the sun stays down, and leaves the sun's rows empty", () => {
    const polar = at({ lat: 78.2, lon: 15.6 }, "Arctic/Longyearbyen")("2026-12-20");
    expect(polar).toMatchObject({ sunrise: null, sunset: null, brahma: null });
    expect(localDay(polar.readAt, "Arctic/Longyearbyen")).toBe("2026-12-20");
    expect(polar.tithi.name.en).toBe("Ekadashi");
  });
});

describe("panchangKept", () => {
  it("hands back the same reading for the same day and place", () => {
    const input = { place: TORONTO, timeZone: ZONE, day: "2026-12-14" };
    expect(panchangKept(input)).toBe(panchangKept(input));
  });
});

describe("occasionOn", () => {
  const now = new Date("2026-11-20T12:00:00Z");
  it("names the water's occasion on its day, in both editions", () => {
    expect(occasionOn("ganga-haridwar", "2026-11-24", now)).toEqual({ en: "Kartik Purnima", hi: "कार्तिक पूर्णिमा" });
  });
  it("counts a span on each of its days, the day itself first", () => {
    expect(occasionOn("ganga-haridwar", "2026-11-21", now)?.en).toBe("Kartik Snan");
  });
  it("gives null on an ordinary day", () => {
    expect(occasionOn("ganga-haridwar", "2026-11-26", now)).toBeNull();
  });
});

describe("weekFrom", () => {
  it("runs from the person's today for seven days", () => {
    // 03:00 UTC on the 14th is still the 13th in Toronto.
    const week = weekFrom(new Date("2026-12-14T03:00:00Z"), ZONE);
    expect(week).toEqual(["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"]);
  });
});
