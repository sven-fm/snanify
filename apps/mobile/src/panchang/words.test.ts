import * as panchang from "~/copy/panchang";
import { panchangFor } from "~/panchang/facts";
import { litPath } from "~/panchang/Moon";
import { clockOn, litWords, nakshatraShort, nakshatraWords, sayLongDay, stepWords, sunWords, tithiUntil, tithiWords } from "~/panchang/words";

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const day = (d: string) => panchangFor({ place: TORONTO, timeZone: ZONE, day: d });

describe("the panchang's words", () => {
  const p = day("2026-12-13");

  it("puts the paksha before the tithi, in both editions", () => {
    expect(tithiWords(p, "en")).toBe("Shukla Panchami");
    expect(tithiWords(p, "hi")).toBe("शुक्ल पंचमी");
  });

  it("dates a tithi end that falls on the next day", () => {
    // Panchami ends at 8:46 AM on the 14th in Toronto.
    expect(tithiUntil(p, ZONE, "en")).toBe("until Mon, 14 Dec, 8:46 AM");
    expect(tithiUntil(p, ZONE, "hi")).toMatch(/^.+, सुबह 8:46 तक$/);
    expect(clockOn(p.sunrise!, p.day, ZONE, "en")).toBe("7:42 AM");
  });

  it("says sunrise and the start of Brahma muhurat on the card", () => {
    expect(sunWords(p, ZONE, "en")).toBe("Sunrise 7:42 AM, Brahma muhurat 5:42 AM");
    expect(sunWords(p, ZONE, "hi")).toBe("सूर्योदय सुबह 7:42, ब्रह्म मुहूर्त सुबह 5:42");
  });

  it("gives a settled nakshatra its name, pada and end", () => {
    expect(nakshatraShort(p, "en")).toBe("Shravana");
    expect(nakshatraWords(p, ZONE, "en")).toEqual({ value: "Shravana, pada 2", sub: "until 10:42 PM" });
    expect(nakshatraWords(p, ZONE, "hi").value).toBe("श्रवण, चरण 2");
  });

  it("never prints a bare name near an edge, and prints both names when contested", () => {
    const near = day("2026-12-07");
    expect(nakshatraShort(near, "en")).toBe("Anuradha, near the edge");
    expect(nakshatraWords(near, ZONE, "en").sub).toMatch(/^Close to the edge, until /);
    const contested = day("2026-12-08");
    expect(nakshatraShort(contested, "en")).toBe("Anuradha or Jyeshtha");
    expect(nakshatraShort(contested, "hi")).toBe("अनुराधा या ज्येष्ठा");
    expect(nakshatraWords(contested, ZONE, "en").sub).toBe("On the edge. By Krishnamurti (KP), Jyeshtha.");
  });

  it("says the sun below the horizon where it stays down", () => {
    const polar = panchangFor({ place: { lat: 78.2, lon: 15.6 }, timeZone: "Arctic/Longyearbyen", day: "2026-12-20" });
    expect(sunWords(polar, "Arctic/Longyearbyen", "en")).toBe("The sun stays below the horizon today");
  });

  it("names the lit share, the long date and the stepper's day", () => {
    expect(litWords(p, "en")).toMatch(/^\d{1,2}% lit$/);
    expect(sayLongDay("2026-12-13", "en")).toBe("Sunday, 13 December");
    expect(sayLongDay("2026-12-13", "hi")).toBe("रविवार, 13 दिसंबर");
    expect(stepWords("2026-12-13", "en")).toEqual({ weekday: "Sun", date: "13" });
  });
});

describe("litPath", () => {
  it("leaves the disc whole at new and full moon", () => {
    expect(litPath(0.004, true)).toBeNull();
    expect(litPath(0.998, false)).toBeNull();
  });

  it("lights the right limb waxing and the left waning, coordinates to two places", () => {
    const waxing = litPath(0.17, true)!;
    const waning = litPath(0.17, false)!;
    expect(waxing).toBe("M 50.00 0.00 A 50.00 50.00 0 0 1 50.00 100.00 A 33.00 50.00 0 0 0 50.00 0.00 Z");
    expect(waning).toBe("M 50.00 0.00 A 50.00 50.00 0 0 0 50.00 100.00 A 33.00 50.00 0 0 1 50.00 0.00 Z");
    // A gibbous moon's terminator bows the other way.
    expect(litPath(0.83, true)).toContain("A 33.00 50.00 0 0 1");
    for (const n of (waxing.match(/\d+(\.\d+)?/g) ?? []).filter((x) => x.includes("."))) expect(n).toMatch(/^\d+\.\d{2}$/);
  });
});

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

describe("the panchang's copy", () => {
  const all = strings(panchang.PANCHANG);
  it("carries no em dash and no middle dot", () => {
    expect(all.filter((s) => /[—·]/.test(s))).toEqual([]);
  });
  it("speaks the Hindi almanac's words", () => {
    const hi = strings(panchang.PANCHANG.hi).join(" ");
    for (const w of ["तिथि", "नक्षत्र", "सूर्योदय", "सूर्यास्त", "ब्रह्म मुहूर्त", "चंद्रोदय", "चंद्रास्त", "शुक्ल पक्ष", "कृष्ण पक्ष"]) expect(hi).toContain(w);
  });
});
