import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   Every clock time a person reads, said one way.

   A twelve-hour clock, the same on every phone and every browser, whatever the
   device's own 12/24 setting: the website, the app and the shared Patra image
   always print the same time. The hour and minute come from Intl as numbers
   (hourCycle "h23"); the words around them are built here by hand. Intl's own
   day-period text differs between Node, Hermes and the browsers ("pm", "PM",
   "p.m.", "अपराह्न"), and a server and a phone that disagree on one letter are
   a hydration error on the site and a flaky test in the app.

   English: "5:21 AM", "12:05 PM", "12:00 AM" at midnight.

   Hindi: the time of day before the time, "सुबह 5:21", "दोपहर 12:05",
   "शाम 5:21", "रात 9:40". That is how a Hindi reader says and writes a time
   every day (on a ticket, in a WhatsApp message, in the newspaper's panchang
   box), and it reads in the respectful register without a Latin "AM" in the
   middle of a Devanagari line. The four words and their hours are CLDR's own
   for Hindi, fixed here so no engine can drift:
     सुबह 4:00 to 11:59, दोपहर 12:00 to 3:59, शाम 4:00 to 7:59,
     रात 8:00 to 3:59.
   --------------------------------------------------------------------------- */

export type Clock = { hour: number; minute: number };

/** The hour each Hindi time-of-day word starts at, in order through the day. */
const HI_PARTS: ReadonlyArray<readonly [number, string]> = [
  [0, "रात"],
  [4, "सुबह"],
  [12, "दोपहर"],
  [16, "शाम"],
  [20, "रात"],
];

/** The Hindi time-of-day word for an hour 0 to 23. */
export function dayPartHi(hour: number): string {
  let word = HI_PARTS[0][1];
  for (const [from, w] of HI_PARTS) if (hour >= from) word = w;
  return word;
}

const two = (n: number) => String(n).padStart(2, "0");

/** The wall clock of `zone` at `at`, hour 0 to 23. */
export function clockIn(at: Date, zone: string): Clock & { second: number } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  /* An engine that still says "24" at midnight is read as 0. */
  return { hour: Number(p.hour) % 24, minute: Number(p.minute), second: Number(p.second) };
}

/** "5:21 AM" or "सुबह 5:21"; with `second`, "5:21:09 AM". */
export function sayClock(c: Clock & { second?: number }, lang: Lang): string {
  const hour = ((Math.trunc(c.hour) % 24) + 24) % 24;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const digits = `${h12}:${two(c.minute)}${c.second === undefined ? "" : `:${two(c.second)}`}`;
  return lang === "hi" ? `${dayPartHi(hour)} ${digits}` : `${digits} ${hour < 12 ? "AM" : "PM"}`;
}

/** The instant on the wall clock of `zone`: "5:21 AM", "सुबह 5:21". */
export function sayClockAt(at: Date, zone: string, lang: Lang, seconds = false): string {
  const c = clockIn(at, zone);
  return sayClock(seconds ? c : { hour: c.hour, minute: c.minute }, lang);
}

/**
 * A wall-clock string as written, never converted: "2026-10-29T06:31" or
 * "2026-10-29T06:31:00+05:30" reads "6:31 AM". The feed's IST times arrive so.
 */
export function sayWallClock(text: string, lang: Lang): string {
  return sayClock({ hour: Number(text.slice(11, 13)), minute: Number(text.slice(14, 16)) }, lang);
}

/** An hour on its own, for a picker or an hourly choice: "5 AM", "सुबह 5". */
export function sayHour(hour: number, lang: Lang): string {
  const h = ((Math.trunc(hour) % 24) + 24) % 24;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return lang === "hi" ? `${dayPartHi(h)} ${h12}` : `${h12} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * A said time held whole on a narrow screen: a no-break space ties "AM" and
 * "PM" to their digits, and the Hindi time of day to its time, so a line
 * wraps before "11:44 AM" and never between "11:44" and "AM".
 */
export function holdClock(text: string): string {
  return text.replace(/(\d) (AM|PM)\b/g, "$1 $2").replace(/(सुबह|दोपहर|शाम|रात) (\d)/g, "$1 $2");
}
