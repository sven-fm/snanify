import { addDays, brahmaOn } from "~/reminders/plan";
import { upcomingRows, UPCOMING_DAYS } from "~/reminders/facts";
import { localDay } from "~/store/day";

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const NOW = new Date("2026-10-28T09:00:00Z");
const base = { water: "ganga-haridwar" as const, place: TORONTO, timeZone: ZONE, now: NOW, city: "Toronto" };

describe("upcomingRows", () => {
  const rows = upcomingRows({ ...base, lang: "en" });

  it("covers today through 60 days, in date order", () => {
    expect(rows.length).toBeGreaterThan(5);
    const days = rows.map((r) => r.key.slice(-10));
    expect(days).toEqual([...days].sort());
    const today = localDay(NOW, ZONE);
    expect(days[0] >= today).toBe(true);
    expect(days[days.length - 1] <= addDays(today, UPCOMING_DAYS)).toBe(true);
  });

  it("names the monthly days as well as the river's", () => {
    const keys = rows.map((r) => r.key);
    expect(keys.some((k) => k.startsWith("ekadashi-"))).toBe(true);
    expect(keys.some((k) => k.startsWith("purnima-"))).toBe(true);
  });

  it("says a named day once, in place of the month's own day on that date", () => {
    const dec = upcomingRows({ ...base, now: new Date("2026-12-16T09:00:00Z"), lang: "en" });
    const on20 = dec.filter((r) => r.key.endsWith("2026-12-20")).map((r) => r.name);
    expect(on20).toEqual(["Vaikuntha Ekadashi"]);
    // Makar Sankranti is that month's sankranti, a day after the crossing.
    const jan = dec.filter((r) => r.key.includes("sankranti-") && r.key.slice(-10) >= "2027-01-10" && r.key.slice(-10) <= "2027-01-20").map((r) => r.name);
    expect(jan).toEqual(["Makar Sankranti"]);
    // The next plain Ekadashi still has its row.
    expect(dec.some((r) => r.key.startsWith("ekadashi-"))).toBe(true);
  });

  it("gives each row the local and the IST window, comma-free of middle dots", () => {
    for (const r of rows) {
      expect(r.local).toMatch(/^Brahma muhurat in Toronto: \d{1,2}:\d\d [AP]M to \d{1,2}:\d\d [AP]M$/);
      expect(r.ist).toMatch(/^The same hour in India: \d{1,2}:\d\d [AP]M to \d{1,2}:\d\d [AP]M IST$/);
      expect(`${r.name}${r.day}${r.local}${r.ist}`).not.toMatch(/[·—]/);
    }
    // Brahma muhurat 5:08 AM in Toronto is the same instant as the IST line beside it.
    expect(rows[0].local).not.toBe(rows[0].ist);
  });

  it("skips a day with no Brahma muhurat to name", () => {
    // Svalbard in the polar night: the sun does not rise, so no row can name a window.
    const polar = upcomingRows({ ...base, place: { lat: 78.2, lon: 15.6 }, timeZone: "Arctic/Longyearbyen", now: new Date("2026-12-10T09:00:00Z"), lang: "en" });
    const days = new Set(polar.map((r) => r.key.slice(-10)));
    for (const d of days) expect(brahmaOn({ lat: 78.2, lon: 15.6 }, "Arctic/Longyearbyen", d)).not.toBeNull();
    expect(brahmaOn({ lat: 78.2, lon: 15.6 }, "Arctic/Longyearbyen", "2026-12-20")).toBeNull();
    expect(polar.every((r) => r.key.slice(-10) !== "2026-12-20")).toBe(true);
  });

  it("speaks Hindi in the Hindi edition", () => {
    const hi = upcomingRows({ ...base, lang: "hi" });
    expect(hi[0].local).toMatch(/^Toronto में ब्रह्म मुहूर्त: (सुबह|रात) \d{1,2}:\d\d से सुबह \d{1,2}:\d\d$/);
  });
});
