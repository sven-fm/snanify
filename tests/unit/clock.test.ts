import { describe, expect, it } from "vitest";
import { clockIn, dayPartHi, sayClock, holdClock, sayClockAt, sayHour, sayWallClock } from "@/lib/clock";

// Every clock time a person reads: twelve hours, the same on every engine.

describe("sayClock", () => {
  const cases: [number, number, string, string][] = [
    [0, 0, "12:00 AM", "रात 12:00"],
    [0, 5, "12:05 AM", "रात 12:05"],
    [3, 59, "3:59 AM", "रात 3:59"],
    [4, 0, "4:00 AM", "सुबह 4:00"],
    [5, 21, "5:21 AM", "सुबह 5:21"],
    [11, 59, "11:59 AM", "सुबह 11:59"],
    [12, 0, "12:00 PM", "दोपहर 12:00"],
    [12, 5, "12:05 PM", "दोपहर 12:05"],
    [12, 59, "12:59 PM", "दोपहर 12:59"],
    [16, 0, "4:00 PM", "शाम 4:00"],
    [17, 21, "5:21 PM", "शाम 5:21"],
    [20, 0, "8:00 PM", "रात 8:00"],
    [21, 40, "9:40 PM", "रात 9:40"],
    [23, 59, "11:59 PM", "रात 11:59"],
  ];

  it.each(cases)("%i:%i reads %s and %s", (hour, minute, en, hi) => {
    expect(sayClock({ hour, minute }, "en")).toBe(en);
    expect(sayClock({ hour, minute }, "hi")).toBe(hi);
  });

  it("uses a plain space, capitals, and no leading zero on the hour", () => {
    const s = sayClock({ hour: 5, minute: 7 }, "en");
    expect(s).toBe("5:07 AM");
    expect(s).not.toMatch(/[  ]/);
  });

  it("adds seconds when asked", () => {
    expect(sayClock({ hour: 13, minute: 2, second: 9 }, "en")).toBe("1:02:09 PM");
    expect(sayClock({ hour: 13, minute: 2, second: 9 }, "hi")).toBe("दोपहर 1:02:09");
  });

  it("names the Hindi part of the day at fixed hours", () => {
    expect([0, 3, 4, 11, 12, 15, 16, 19, 20, 23].map(dayPartHi)).toEqual([
      "रात", "रात", "सुबह", "सुबह", "दोपहर", "दोपहर", "शाम", "शाम", "रात", "रात",
    ]);
  });
});

describe("sayClockAt", () => {
  it("reads the wall clock of the zone, half-hour offsets included", () => {
    // 23:35 UTC is 5:05 AM the next day in India (UTC+5:30).
    const at = new Date("2026-12-15T23:35:00Z");
    expect(clockIn(at, "Asia/Kolkata")).toMatchObject({ hour: 5, minute: 5 });
    expect(sayClockAt(at, "Asia/Kolkata", "en")).toBe("5:05 AM");
    expect(sayClockAt(at, "Asia/Kolkata", "hi")).toBe("सुबह 5:05");
    expect(sayClockAt(at, "UTC", "en")).toBe("11:35 PM");
  });

  it("says midnight and noon in India", () => {
    expect(sayClockAt(new Date("2026-12-15T18:30:00Z"), "Asia/Kolkata", "en")).toBe("12:00 AM");
    expect(sayClockAt(new Date("2026-12-15T18:30:00Z"), "Asia/Kolkata", "hi")).toBe("रात 12:00");
    expect(sayClockAt(new Date("2026-12-16T06:30:00Z"), "Asia/Kolkata", "en")).toBe("12:00 PM");
    expect(sayClockAt(new Date("2026-12-16T06:30:00Z"), "Asia/Kolkata", "hi")).toBe("दोपहर 12:00");
  });

  it("says a window with both ends whole", () => {
    const from = sayClockAt(new Date("2026-12-15T23:37:00Z"), "Asia/Kolkata", "en");
    const to = sayClockAt(new Date("2026-12-16T00:32:00Z"), "Asia/Kolkata", "en");
    expect(`${from} to ${to}`).toBe("5:07 AM to 6:02 AM");
  });

  it("can carry seconds for a live clock", () => {
    expect(sayClockAt(new Date("2026-12-16T11:51:09Z"), "Asia/Kolkata", "en", true)).toBe("5:21:09 PM");
  });
});

describe("sayWallClock and sayHour", () => {
  it("reads a wall-clock string as written, never converted", () => {
    expect(sayWallClock("2026-10-29T06:31", "en")).toBe("6:31 AM");
    expect(sayWallClock("2026-10-29T17:21:00+05:30", "hi")).toBe("शाम 5:21");
    expect(sayWallClock("2026-10-29T00:05:00Z", "en")).toBe("12:05 AM");
  });

  it("says an hour on its own", () => {
    expect(sayHour(0, "en")).toBe("12 AM");
    expect(sayHour(5, "en")).toBe("5 AM");
    expect(sayHour(12, "en")).toBe("12 PM");
    expect(sayHour(17, "hi")).toBe("शाम 5");
  });
});

describe("holdClock", () => {
  it("ties the day part to the time, in both editions", () => {
    expect(holdClock("Sunrise 7:44 AM, Brahma muhurat 6:12 PM")).toBe("Sunrise 7:44 AM, Brahma muhurat 6:12 PM");
    expect(holdClock("सूर्योदय सुबह 7:44, ब्रह्म मुहूर्त रात 9:40")).toBe("सूर्योदय सुबह 7:44, ब्रह्म मुहूर्त रात 9:40");
    expect(holdClock("Shukla Saptami")).toBe("Shukla Saptami");
  });
});
