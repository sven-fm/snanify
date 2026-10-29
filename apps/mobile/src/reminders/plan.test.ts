import { DEFAULT_REMINDERS, type ReminderSettings } from "~/store/settings";
import { localDay } from "~/store/day";
import { nextOccasion } from "~/reminders/next";
import { atLocal, brahmaOn, MAX_REMINDERS, occasionToday, planReminders, type Reminder } from "~/reminders/plan";

/* Toronto, on the morning of 28 October 2026. The occasion days below are the
   ones docs/panchang-check.md read off Drik Panchang for Haridwar: Rama Ekadashi
   5 November, Yam Dwitiya 11 November, Kartik Purnima 24 November 2026. */

const TORONTO = { lat: 43.65, lon: -79.38 };
const ZONE = "America/Toronto";
const NOW = new Date("2026-10-28T09:00:00Z");
const ALL_ON: ReminderSettings = { daily: true, dailyAt: "brahma", riverDays: true, moon: true, ekadashi: true, festivals: true };
const OFF: ReminderSettings = { daily: false, dailyAt: "brahma", riverDays: false, moon: false, ekadashi: false, festivals: false };

function plan(settings: ReminderSettings, water: Parameters<typeof planReminders>[0]["water"] = "ganga-haridwar", days?: number): Reminder[] {
  return planReminders({ settings, place: TORONTO, timeZone: ZONE, water, lang: "en", now: NOW, days });
}

const onDay = (rs: Reminder[], day: string) => rs.filter((r) => localDay(r.at, ZONE) === day);

/** Hours and minutes on the Toronto clock. */
function clock(at: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
}

describe("planReminders", () => {
  const all = plan(ALL_ON);

  it("plans only the future, sorted, one a local day", () => {
    expect(all.length).toBeGreaterThan(20);
    expect(all.every((r) => r.at.getTime() > NOW.getTime())).toBe(true);
    expect(all.map((r) => r.at.getTime())).toEqual([...all.map((r) => r.at.getTime())].sort((a, b) => a - b));
    const days = all.map((r) => localDay(r.at, ZONE));
    expect(new Set(days).size).toBe(days.length);
  });

  it("holds at most sixty, nearest first, even over 120 days", () => {
    const long = plan(ALL_ON, "ganga-haridwar", 120);
    expect(long.length).toBe(MAX_REMINDERS);
    expect(long[0]).toEqual(all[0]);
    expect(new Set(long.map((r) => localDay(r.at, ZONE))).size).toBe(long.length);
  });

  it("names Kartik Purnima as a river day for Haridwar, at the person's own Brahma muhurat", () => {
    const [r] = onDay(all, "2026-11-24");
    expect(r.kind).toBe("river");
    expect(r.title).toBe("Kartik Purnima today");
    expect(r.at).toEqual(brahmaOn(TORONTO, ZONE, "2026-11-24")!.start);
    // The occasion replaces the daily reminder: one notification that morning.
    expect(onDay(all, "2026-11-24")).toHaveLength(1);
  });

  it("keeps Kartik Purnima off the river days of a water it does not list", () => {
    const kaveri = plan(ALL_ON, "kaveri-talakaveri");
    expect(kaveri.filter((r) => r.kind === "river" && r.title.includes("Kartik Purnima"))).toEqual([]);
    const riverOnly = plan({ ...OFF, riverDays: true }, "kaveri-talakaveri");
    expect(riverOnly.filter((r) => r.title.includes("Kartik Purnima"))).toEqual([]);
  });

  it("names Yam Dwitiya for the Yamuna on 11 November", () => {
    const [r] = onDay(plan(ALL_ON, "yamuna-mathura"), "2026-11-11");
    expect(r.kind).toBe("river");
    expect(r.title).toBe("Yam Dwitiya today");
  });

  it("with only Ekadashi on, every reminder is an Ekadashi, Rama Ekadashi among them", () => {
    const only = plan({ ...OFF, ekadashi: true });
    expect(only.length).toBeGreaterThan(0);
    expect(only.every((r) => r.kind === "ekadashi")).toBe(true);
    expect(onDay(only, "2026-11-05")).toHaveLength(1);
  });

  it("rings a fixed daily time on the local clock, across the change of clocks", () => {
    const fixed = plan({ ...OFF, daily: true, dailyAt: { hour: 6, minute: 15 } });
    expect(fixed).toHaveLength(30);
    expect(fixed.every((r) => r.kind === "daily" && clock(r.at) === "06:15")).toBe(true);
    // Toronto leaves daylight time on 1 November 2026.
    expect(onDay(fixed, "2026-11-02")[0].at.toISOString()).toBe("2026-11-02T11:15:00.000Z");
    expect(onDay(fixed, "2026-10-29")[0].at.toISOString()).toBe("2026-10-29T10:15:00.000Z");
  });

  it("speaks Hindi in the Hindi edition", () => {
    const hi = planReminders({ settings: ALL_ON, place: TORONTO, timeZone: ZONE, water: "ganga-haridwar", lang: "hi", now: NOW });
    expect(onDay(hi, "2026-11-24")[0].title).toBe("आज कार्तिक पूर्णिमा");
  });

  it("plans the defaults without Ekadashi", () => {
    expect(plan(DEFAULT_REMINDERS).some((r) => r.kind === "ekadashi")).toBe(false);
  });
});

describe("atLocal", () => {
  it("reads the wall clock of the zone", () => {
    expect(atLocal("2026-11-24", 6, 15, ZONE).toISOString()).toBe("2026-11-24T11:15:00.000Z");
    expect(atLocal("2026-11-24", 6, 15, "Asia/Kolkata").toISOString()).toBe("2026-11-24T00:45:00.000Z");
  });
});

describe("nextOccasion", () => {
  it("names the next day this water keeps, with the person's Brahma muhurat", () => {
    const next = nextOccasion({ water: "ganga-haridwar", place: TORONTO, timeZone: ZONE, lang: "en", now: NOW });
    expect(next).not.toBeNull();
    expect(next!.name).toBe("Naraka Chaturdashi");
    expect(next!.day).toBe("Sun, 8 Nov");
    const b = brahmaOn(TORONTO, ZONE, "2026-11-08")!;
    expect(next!.window).toBe(`Brahma muhurat ${clock(b.start)} to ${clock(b.end)}`);
  });
});

describe("occasionToday", () => {
  it("names the day's occasion for the water in both editions", () => {
    const morning = new Date("2026-11-24T11:00:00Z");
    expect(occasionToday("ganga-haridwar", morning, ZONE)).toEqual({ en: "Kartik Purnima", hi: "कार्तिक पूर्णिमा" });
  });

  it("names the monthly day where the water keeps no festival, and is null on a plain day", () => {
    expect(occasionToday("kaveri-talakaveri", new Date("2026-11-24T11:00:00Z"), ZONE)).toEqual({ en: "Purnima", hi: "पूर्णिमा" });
    expect(occasionToday("kaveri-talakaveri", new Date("2026-11-26T11:00:00Z"), ZONE)).toBeNull();
  });
});
