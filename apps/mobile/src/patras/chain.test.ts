import { addDays, chain, isNamedCount, monthWeeks, weekday } from "~/patras/chain";

const on = (...days: string[]) => days.map((day) => ({ day }));

describe("addDays", () => {
  it("steps across month and year ends and the leap day", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-13", -6)).toBe("2026-12-07");
  });

  it("names the weekday, Sunday as 0", () => {
    expect(weekday("2026-12-13")).toBe(0);
    expect(weekday("2026-12-19")).toBe(6);
  });
});

describe("chain", () => {
  it("counts the run ending today", () => {
    const c = chain(on("2026-12-11", "2026-12-12", "2026-12-13"), "2026-12-13");
    expect(c.todayDone).toBe(true);
    expect(c.run).toBe(3);
  });

  it("keeps the run live through yesterday while today is open", () => {
    const c = chain(on("2026-12-11", "2026-12-12"), "2026-12-13");
    expect(c.todayDone).toBe(false);
    expect(c.run).toBe(2);
  });

  it("reads 0 once the last Patra is two days back", () => {
    expect(chain(on("2026-12-10", "2026-12-11"), "2026-12-13").run).toBe(0);
    expect(chain([], "2026-12-13").run).toBe(0);
  });

  it("runs across a year end", () => {
    const c = chain(on("2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"), "2027-01-02");
    expect(c.run).toBe(4);
    expect(c.longest).toBe(4);
  });

  it("finds the longest run, whatever the order on the shelf", () => {
    const c = chain(on("2026-11-05", "2026-11-01", "2026-11-02", "2026-11-03", "2026-12-12", "2026-12-13"), "2026-12-13");
    expect(c.run).toBe(2);
    expect(c.longest).toBe(3);
  });

  it("lays out the last seven days ending today", () => {
    const c = chain(on("2026-12-07", "2026-12-10", "2026-12-13"), "2026-12-13");
    expect(c.week.map((d) => d.day)).toEqual([
      "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13",
    ]);
    expect(c.week.map((d) => d.done)).toEqual([true, false, false, true, false, false, true]);
  });

  it("names the next count and the mornings left", () => {
    expect(chain([], "2026-12-13").next).toEqual({ at: 11, left: 11 });
    const nine = on(...Array.from({ length: 9 }, (_, i) => addDays("2026-12-13", -i)));
    expect(chain(nine, "2026-12-13").next).toEqual({ at: 11, left: 2 });
    const eleven = on(...Array.from({ length: 11 }, (_, i) => addDays("2026-12-13", -i)));
    expect(chain(eleven, "2026-12-13").next).toEqual({ at: 21, left: 10 });
    const many = on(...Array.from({ length: 108 }, (_, i) => addDays("2026-12-13", -i)));
    expect(chain(many, "2026-12-13").next).toBeNull();
    expect(chain(many, "2026-12-13").run).toBe(108);
  });
});

describe("the named counts", () => {
  it("are 11, 21, 40 and 108", () => {
    expect([10, 11, 21, 40, 108, 109, null].map(isNamedCount)).toEqual([false, true, true, true, true, false, false]);
  });
});

describe("monthWeeks", () => {
  it("sets December 2026 from its Tuesday the 1st", () => {
    const weeks = monthWeeks("2026-12-13");
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(weeks[4]).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null]);
  });

  it("holds February 2026 in four full weeks and a leap February in five", () => {
    expect(monthWeeks("2026-02-10")).toHaveLength(4);
    expect(monthWeeks("2026-02-10").flat().filter(Boolean)).toHaveLength(28);
    expect(monthWeeks("2028-02-10").flat().filter(Boolean)).toHaveLength(29);
  });
});

describe("the count lines", () => {
  // Imported here so the lines are checked beside the counts they speak.
  const { inARowLine, markCountLine, nextCountLine, todayMakesLine } = jest.requireActual<typeof import("~/copy/snan")>("~/copy/snan");

  it("say the run and what today makes in both languages", () => {
    expect(inARowLine(6, "en")).toBe("6 mornings in a row.");
    expect(inARowLine(6, "hi")).toBe("लगातार 6 सुबह।");
    expect(todayMakesLine(7, "en")).toBe("Today makes 7.");
    expect(todayMakesLine(7, "hi")).toBe("आज सातवीं होगी।");
    expect(todayMakesLine(12, "hi")).toBe("आज 12वीं होगी।");
  });

  it("name the next count, one morning out and further", () => {
    expect(nextCountLine({ at: 11, left: 2 }, "en")).toBe("Your 11th morning is 2 mornings away.");
    expect(nextCountLine({ at: 21, left: 1 }, "en")).toBe("Your 21st morning comes next.");
    expect(nextCountLine({ at: 11, left: 3 }, "hi")).toBe("आपकी 11वीं सुबह अब 3 सुबह दूर है।");
    expect(nextCountLine({ at: 40, left: 1 }, "hi")).toBe("आपकी 40वीं सुबह अगली है।");
  });

  it("mark the named count at the mark", () => {
    expect(markCountLine(108, "en")).toBe("Your 108th morning.");
    expect(markCountLine(21, "hi")).toBe("आपकी 21वीं सुबह।");
  });
});
