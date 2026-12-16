import { DEFAULT_REMINDERS, type ReminderSettings } from "~/store/settings";
import { localDay } from "~/store/day";
import { nextOccasion } from "~/reminders/next";
import { atLocal, brahmaOn, MAX_REMINDERS, occasionToday, planReminders, type PlanInput, type Reminder } from "~/reminders/plan";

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

const mornings = (rs: Reminder[]) => rs.filter((r) => r.when === "morning");
const evenings = (rs: Reminder[]) => rs.filter((r) => r.when === "evening");
const onDay = (rs: Reminder[], day: string) => mornings(rs).filter((r) => localDay(r.at, ZONE) === day);

/** Hours and minutes on the Toronto clock. */
function clock(at: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
}

/** The same time as a person reads it: "5:07 AM" (src/lib/clock.ts). */
function said(at: Date): string {
  const [h, m] = clock(at).split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

describe("planReminders", () => {
  const all = plan(ALL_ON);

  it("plans only the future, sorted, one morning and at most one evening a local day", () => {
    expect(all.length).toBeGreaterThan(20);
    expect(all.every((r) => r.at.getTime() > NOW.getTime())).toBe(true);
    expect(all.map((r) => r.at.getTime())).toEqual([...all.map((r) => r.at.getTime())].sort((a, b) => a - b));
    for (const part of [mornings(all), evenings(all)]) {
      const days = part.map((r) => localDay(r.at, ZONE));
      expect(new Set(days).size).toBe(days.length);
    }
  });

  it("holds at most sixty, nearest first, even over 120 days", () => {
    const long = plan(ALL_ON, "ganga-haridwar", 120);
    expect(long.length).toBe(MAX_REMINDERS);
    expect(long[0]).toEqual(all[0]);
    // Sixty mornings fill the budget: the evenings give way.
    expect(evenings(long)).toEqual([]);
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
    // The daily reminder alone: no occasion is on, so no evening either.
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
    expect(next!.window).toBe(`Brahma muhurat ${said(b.start)} to ${said(b.end)}`);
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

/* The days named, the evenings before. Toronto again; Karva Chauth fell on
   Krishna Chaturthi, 29 October 2026. Toronto leaves daylight time on
   1 November 2026, between the Ekadashi of 22 October and that of 5 November. */

describe("the daily reminder names the day", () => {
  it("carries the tithi with its paksha at the person's own sunrise", () => {
    const [r] = onDay(plan(ALL_ON), "2026-10-29");
    expect(r.kind).toBe("daily");
    expect(r.title).toBe("Brahma muhurat begins");
    expect(r.body).toBe("Krishna Chaturthi. Your Ganga snan, three minutes from home.");
  });

  it("carries it at a fixed time too, and in Hindi", () => {
    const fixed = plan({ ...OFF, daily: true, dailyAt: { hour: 6, minute: 15 } });
    expect(onDay(fixed, "2026-10-29")[0].body).toBe("Krishna Chaturthi. Your Ganga snan, three minutes from home.");
    const hi = planReminders({ settings: ALL_ON, place: TORONTO, timeZone: ZONE, water: "ganga-haridwar", lang: "hi", now: NOW });
    expect(onDay(hi, "2026-10-29")[0].body).toBe("कृष्ण चतुर्थी। आपका गंगा स्नान, घर से तीन मिनट।");
  });

  it("gives every daily body a tithi, short enough for a lock screen", () => {
    const daily = plan(ALL_ON).filter((r) => r.kind === "daily");
    expect(daily.length).toBeGreaterThan(10);
    for (const r of daily) {
      expect(r.body).toMatch(/^(Shukla|Krishna) \w+\. Your Ganga snan/);
      expect(r.body.length).toBeLessThanOrEqual(90);
    }
  });

  it("leaves an occasion morning as it was: the occasion wins, with its own body", () => {
    const [r] = onDay(plan(ALL_ON), "2026-11-24");
    expect(r.body).toBe("Brahma muhurat begins. Your Ganga snan, three minutes from home.");
  });
});

describe("the evening before a day the person keeps", () => {
  const EARLY = new Date("2026-10-20T09:00:00Z");
  const at = (now: Date, settings: ReminderSettings = ALL_ON, extra: Partial<PlanInput> = {}) =>
    planReminders({ settings, place: TORONTO, timeZone: ZONE, water: "ganga-haridwar", lang: "en", now, ...extra });

  it("rings at 19:30 on the person's clock, on both sides of the change of clocks", () => {
    const eve = evenings(at(EARLY));
    expect(eve.length).toBeGreaterThan(3);
    expect(eve.every((r) => clock(r.at) === "19:30")).toBe(true);
    const byId = new Map(eve.map((r) => [r.id, r]));
    // 21 October in daylight time, 4 November in standard time.
    expect(byId.get("evening-ekadashi-2026-10-22")!.at.toISOString()).toBe("2026-10-21T23:30:00.000Z");
    expect(byId.get("evening-ekadashi-2026-11-05")!.at.toISOString()).toBe("2026-11-05T00:30:00.000Z");
  });

  it("names tomorrow and its Brahma muhurat", () => {
    const r = evenings(at(EARLY)).find((x) => x.id === "evening-ekadashi-2026-11-05")!;
    expect(r.title).toBe("Tomorrow: Ekadashi");
    expect(r.body).toBe(`Brahma muhurat begins at ${said(brahmaOn(TORONTO, ZONE, "2026-11-05")!.start)}. Your Ganga snan, three minutes from home.`);
    const span = evenings(at(EARLY)).find((x) => x.id === "evening-river-2026-10-27")!;
    expect(span.title).toBe("Kartik Snan begins tomorrow");
    const hi = evenings(at(EARLY, ALL_ON, { lang: "hi" })).find((x) => x.id === "evening-ekadashi-2026-11-05")!;
    expect(hi.title).toBe("कल एकादशी");
    expect(hi.body).toMatch(/^कल ब्रह्म मुहूर्त (सुबह|रात) \d{1,2}:\d\d पर। आपका गंगा स्नान, घर से तीन मिनट।$/);
  });

  it("follows the switches: only the kinds switched on, and nothing with them all off", () => {
    expect(evenings(at(EARLY, { ...OFF, daily: true }))).toEqual([]);
    const only = evenings(at(EARLY, { ...OFF, ekadashi: true }));
    expect(only.map((r) => r.id).slice(0, 2)).toEqual(["evening-ekadashi-2026-10-22", "evening-ekadashi-2026-11-05"]);
    expect(only.every((r) => r.kind === "ekadashi")).toBe(true);
  });

  it("skips an evening already past, and keeps the morning", () => {
    const before = at(new Date("2026-11-04T23:00:00Z")); // 18:00 in Toronto
    expect(before.some((r) => r.id === "evening-ekadashi-2026-11-05")).toBe(true);
    const after = at(new Date("2026-11-05T01:00:00Z")); // 20:00 in Toronto
    expect(after.some((r) => r.id === "evening-ekadashi-2026-11-05")).toBe(false);
    expect(after.some((r) => r.id === "ekadashi-2026-11-05")).toBe(true);
  });

  it("sends one evening when two occasions share the next day, naming the one the morning names", () => {
    const all = plan(ALL_ON);
    const eve = evenings(all).filter((r) => localDay(r.at, ZONE) === "2026-11-23");
    expect(eve).toHaveLength(1);
    expect(eve[0].title).toBe("Tomorrow: Kartik Purnima");
    expect(onDay(all, "2026-11-24")[0].title).toBe("Kartik Purnima today");
  });

  it("spends the budget on mornings first, then the nearest evenings in the room left", () => {
    const tight = plan(ALL_ON, "ganga-haridwar", 55);
    const open = plan({ ...ALL_ON, daily: false }, "ganga-haridwar", 55);
    expect(tight).toHaveLength(MAX_REMINDERS);
    expect(mornings(tight)).toHaveLength(55);
    const room = MAX_REMINDERS - 55;
    // The evenings kept are the nearest ones the plan had.
    expect(evenings(tight).map((r) => r.id)).toEqual(evenings(open).slice(0, room).map((r) => r.id));
    expect(evenings(open).length).toBeGreaterThan(room);
  });
});

describe("on a phone east of India", () => {
  const SYDNEY = { lat: -33.87, lon: 151.21 };
  const SYD = "Australia/Sydney";
  const sydClock = (at: Date) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: SYD, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
  const all = planReminders({ settings: ALL_ON, place: SYDNEY, timeZone: SYD, water: "ganga-haridwar", lang: "en", now: NOW });

  it("rings every evening at 19:30 on the Sydney clock, the day before its morning", () => {
    const eve = evenings(all);
    expect(eve.length).toBeGreaterThan(0);
    for (const r of eve) {
      expect(sydClock(r.at)).toBe("19:30");
      const day = r.id.slice(-10);
      expect(localDay(r.at, SYD)).toBe(new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8) - 1, 12)).toISOString().slice(0, 10));
    }
  });

  it("rings every morning before the Sydney sunrise, and holds at most sixty", () => {
    expect(all.length).toBeLessThanOrEqual(MAX_REMINDERS);
    for (const r of mornings(all)) expect(Number(sydClock(r.at).slice(0, 2))).toBeLessThan(7);
  });
});
