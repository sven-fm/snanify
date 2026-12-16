import { describe, expect, it } from "vitest";
import { calendarFile } from "@/lib/web/calendar";
import type { Reminder } from "@/shared/app";

/* The reminders as a calendar file (RFC 5545): one event a reminder, CRLF
   lines folded at 75 octets, text escaped, at most the app's sixty. */

const NOW = new Date("2026-12-14T10:00:00Z");

function reminder(i: number, over: Partial<Reminder> = {}): Reminder {
  return {
    id: `daily-${i}`,
    at: new Date(NOW.getTime() + (i + 1) * 86_400_000),
    kind: "daily",
    when: "morning",
    title: "Brahma muhurat begins",
    body: "Shukla Ekadashi. Your Ganga snan, three minutes from home.",
    ...over,
  };
}

const lines = (text: string) => text.split("\r\n").slice(0, -1);
const octets = (s: string) => new TextEncoder().encode(s).length;

describe("calendarFile", () => {
  it("writes one event per reminder", () => {
    const text = calendarFile([reminder(0), reminder(1)], "en", NOW);
    expect(text.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(text.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(text.split("BEGIN:VEVENT").length - 1).toBe(2);
    expect(text).toContain("UID:daily-0@snanify.com");
  });

  it("ends every line in CRLF and folds at 75 octets, in both editions", () => {
    const long = reminder(0, {
      title: "कल कार्तिक पूर्णिमा, गंगा स्नान का बड़ा पर्व, ब्रह्म मुहूर्त में अपना स्नान कीजिए",
      body: "कल ब्रह्म मुहूर्त सुबह 5:12 पर। आपका गंगा स्नान, घर से तीन मिनट। ".repeat(3),
    });
    for (const lang of ["en", "hi"] as const) {
      const text = calendarFile([long, reminder(1)], lang, NOW);
      expect(text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
      for (const line of lines(text)) expect(octets(line)).toBeLessThanOrEqual(75);
      // Unfolded, the title comes back whole.
      expect(text.replace(/\r\n /g, "")).toContain(`SUMMARY:${long.title.replace(/,/g, "\\,")}`);
    }
  });

  it("escapes text per RFC 5545", () => {
    const text = calendarFile([reminder(0, { title: "Tomorrow: Magh Purnima, Prayagraj; the Sangam" })], "en", NOW);
    expect(text).toContain("SUMMARY:Tomorrow: Magh Purnima\\, Prayagraj\\; the Sangam");
  });

  it("dates each start in UTC", () => {
    const text = calendarFile([reminder(0, { at: new Date("2026-12-15T00:30:00Z") })], "en", NOW);
    expect(text).toContain("DTSTART:20261215T003000Z");
    expect(text).toContain("DTEND:20261215T004000Z");
  });

  it("keeps at most sixty", () => {
    const many = Array.from({ length: 70 }, (_, i) => reminder(i));
    const text = calendarFile(many, "en", NOW);
    expect(text.split("BEGIN:VEVENT").length - 1).toBe(60);
  });
});
