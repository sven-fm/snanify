import { counts, dayLabel, groupByMonth } from "~/patras/group";
import type { PatraEntry } from "~/store/patras";

const reading = { kind: "normal" } as unknown as PatraEntry["reading"];
const entry = (day: string, water: PatraEntry["water"], shared = false): PatraEntry => ({
  day,
  water,
  madeAt: `${day}T05:00:00.000Z`,
  timeZone: "UTC",
  morningNo: 1,
  tithi: { en: "Panchami", hi: "पंचमी" },
  occasion: null,
  reading,
  imageUri: null,
  shared,
  sankalp: "",
});

const list = [entry("2026-09-30", "ganga-haridwar"), entry("2026-10-02", "ganga-haridwar", true), entry("2026-10-28", "yamuna-mathura")];

describe("groupByMonth", () => {
  it("gives two groups for September and October, October first", () => {
    const groups = groupByMonth(list, "en");
    expect(groups.map((g) => g.month)).toEqual(["October 2026", "September 2026"]);
    expect(groups[0].entries.map((e) => e.day)).toEqual(["2026-10-28", "2026-10-02"]);
    expect(groups[1].entries.map((e) => e.day)).toEqual(["2026-09-30"]);
  });

  it("names the month in Hindi for a Hindi phone", () => {
    expect(groupByMonth(list, "hi")[0].month).toContain("2026");
    expect(groupByMonth(list, "hi")[0].month).not.toBe("October 2026");
  });

  it("is empty for no entries", () => {
    expect(groupByMonth([], "en")).toEqual([]);
  });
});

describe("counts", () => {
  it("counts mornings, distinct waters and sheets sent", () => {
    expect(counts(list)).toEqual({ mornings: 3, waters: 2, sent: 1 });
  });
});

describe("dayLabel", () => {
  it("reads the weekday and date of a civil day", () => {
    expect(dayLabel("2026-10-28", "en")).toBe("Wed 28");
  });
});
