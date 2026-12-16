import { panchangCardModel, cardName, fullDate } from "~/panchang/card/model";
import { panchangFor } from "~/panchang/facts";
import type { RiverReading } from "~/rivers/feed";

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const day = (d: string) => panchangFor({ place: TORONTO, timeZone: ZONE, day: d });

const LIVE: RiverReading = {
  reading: { kind: "modelled", cumecs: 797, modelledFor: "2026-12-13", stale: false, percentile: 86, band: "full", series: [] },
  asOf: "2026-12-13T02:00:00Z",
  offline: false,
};
const GANGA = { name: "Ganga", city: "Haridwar", reading: LIVE };

const base = { p: day("2026-12-13"), zone: ZONE, lang: "en" as const, today: true, city: "Toronto", occasion: null, river: GANGA };

describe("the panchang card's words", () => {
  it("names today, the full date, the city, and the tithi with its paksha", () => {
    const m = panchangCardModel(base);
    expect(m.what).toBe("Today's panchang");
    expect(m.date).toBe("Sunday, 13 December 2026");
    expect(m.city).toBe("Toronto");
    expect(m.tithi).toBe("Shukla Panchami");
    expect(m.tithiSub).toBe("Shukla paksha, the bright half, until Mon, 14 Dec, 8:46 AM");
    expect(m.site).toBe("snanify.com");
  });

  it("names another day by its weekday, in both editions", () => {
    expect(cardName("2026-12-14", false, "en")).toBe("Monday's panchang");
    expect(cardName("2026-12-14", false, "hi")).toBe("सोमवार का पंचांग");
    expect(cardName("2026-12-14", true, "hi")).toBe("आज का पंचांग");
    expect(fullDate("2026-12-14", "hi")).toBe("सोमवार, 14 दिसंबर 2026");
  });

  it("sets the screen's rows in the screen's words, moonrise only on a day the moon rises", () => {
    const m = panchangCardModel(base);
    expect(m.rows.map((r) => r.key)).toEqual(["nakshatra", "sunrise", "sunset", "brahma", "moonrise"]);
    expect(m.rows[0].value).toBe("Shravana, pada " + base.p.nakshatra.pada);
    expect(m.rows[3].value).toMatch(/^\d{1,2}:\d\d [AP]M to \d{1,2}:\d\d [AP]M$/);
    const first = panchangCardModel({ ...base, p: day("2026-12-01"), today: false });
    expect(first.rows.map((r) => r.key)).toEqual(["nakshatra", "sunrise", "sunset", "brahma"]);
  });

  it("keeps the nakshatra's edge words on a contested day", () => {
    const m = panchangCardModel({ ...base, p: day("2026-12-08"), today: false });
    expect(m.rows[0].sub).toBe("On the edge. By Krishnamurti (KP), Jyeshtha.");
  });

  it("carries today's live river figure, plainly, and never the word measured", () => {
    const m = panchangCardModel(base);
    expect(m.river).toEqual({
      name: "Ganga",
      city: "Haridwar",
      state: "High today",
      figure: "797 m³/s",
      rank: "Higher than on 86% of days at this time of year since 1997",
      percentile: 86,
    });
    expect(JSON.stringify(m)).not.toMatch(/measured/i);
    expect(JSON.stringify(panchangCardModel({ ...base, lang: "hi" }))).not.toMatch(/measured|मापा/i);
  });

  it("leaves the river off another day, a dated figure and the season's usual flow", () => {
    expect(panchangCardModel({ ...base, p: day("2026-12-14"), today: false }).river).toBeNull();
    expect(panchangCardModel({ ...base, river: { ...GANGA, reading: { ...LIVE, offline: true } } }).river).toBeNull();
    const usual: RiverReading = { reading: { kind: "normal", cumecs: 700, forDate: "2026-12-13" }, asOf: "2026-12-13", offline: true };
    expect(panchangCardModel({ ...base, river: { ...GANGA, reading: usual } }).river).toBeNull();
    expect(panchangCardModel({ ...base, river: null }).river).toBeNull();
  });

  it("draws the same river for the same day and place", () => {
    expect(panchangCardModel(base).seed).toBe(panchangCardModel(base).seed);
    expect(panchangCardModel(base).seed).toMatch(/^[0-9a-f]{8}$/);
  });

  it("speaks Hindi in the Hindi edition, with no em dash in either", () => {
    const m = panchangCardModel({ ...base, lang: "hi", city: "टोरंटो" });
    expect(m.what).toBe("आज का पंचांग");
    expect(m.tithi).toBe("शुक्ल पंचमी");
    expect(m.rows[1].label).toBe("सूर्योदय");
    for (const lang of ["en", "hi"] as const) expect(JSON.stringify(panchangCardModel({ ...base, lang }))).not.toMatch(/[—·]/);
  });
});
