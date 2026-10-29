import { recordMark, type PatraEntry } from "~/store/patras";
import { isSecondSession } from "~/store/device";

const reading = { kind: "normal", cumecs: 1000, forDate: "2026-10-28" } as PatraEntry["reading"];
const base = { water: "ganga-haridwar" as const, tithi: { en: "Panchami", hi: "पंचमी" }, occasion: null, reading, sankalp: "May all be well." };
const TO = "America/Toronto";

describe("recordMark", () => {
  it("makes one entry per local day", () => {
    const a = recordMark([], { ...base, at: new Date("2026-10-28T10:00:00Z"), timeZone: TO });
    expect(a.isNew).toBe(true);
    const b = recordMark(a.entries, { ...base, at: new Date("2026-10-28T20:00:00Z"), timeZone: TO });
    expect(b.isNew).toBe(false);
    expect(b.entries).toHaveLength(1);
    expect(b.entry).toBe(a.entry);
  });

  it("keeps the words made that morning on the entry", () => {
    const a = recordMark([], { ...base, at: new Date("2026-10-28T10:00:00Z"), timeZone: TO });
    expect(a.entry.sankalp).toBe("May all be well.");
  });

  it("makes two entries across local midnight", () => {
    const a = recordMark([], { ...base, at: new Date("2026-10-29T03:59:00Z"), timeZone: TO });
    const b = recordMark(a.entries, { ...base, at: new Date("2026-10-29T04:01:00Z"), timeZone: TO });
    expect(b.entries.map((e) => e.morningNo)).toEqual([1, 2]);
  });

  it("counts a new day in a new zone after travel", () => {
    const a = recordMark([], { ...base, at: new Date("2026-10-28T20:00:00Z"), timeZone: TO });
    const b = recordMark(a.entries, { ...base, at: new Date("2026-10-29T01:00:00Z"), timeZone: "Asia/Kolkata" });
    expect(b.isNew).toBe(true);
    expect(b.entry.morningNo).toBe(2);
  });
});

describe("isSecondSession", () => {
  it("is true for exactly two distinct days", () => {
    expect(isSecondSession(["2026-10-28"])).toBe(false);
    expect(isSecondSession(["2026-10-28", "2026-10-29"])).toBe(true);
    expect(isSecondSession(["2026-10-28", "2026-10-29", "2026-10-30"])).toBe(false);
  });
});
