import { localePath, type Lang } from "@/lib/locales";
import { MAX_REMINDERS, type Reminder } from "@/lib/local";

/* The reminders as a calendar file (RFC 5545). The phone schedules local
   notifications; a browser hands the same plan to the person's own calendar,
   which rings at each one. One event a reminder, ten minutes long, with an
   alarm at its start. Every time is the plan's own, from planReminders. */

const SITE = "https://www.snanify.com";
const MINUTES = 10;

const NAME: Record<Lang, string> = { en: "Snanify reminders", hi: "Snanify रिमाइंडर" };

/** "20261215T003000Z": an instant in UTC. */
function stamp(at: Date): string {
  return at.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** TEXT values: backslash, semicolon, comma and a line break escaped. */
function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

const encoder = new TextEncoder();

/** One content line, folded at 75 octets without splitting a character. */
function fold(line: string): string {
  const out: string[] = [];
  let part = "";
  let size = 0;
  let limit = 75;
  for (const ch of line) {
    const n = encoder.encode(ch).length;
    if (size + n > limit) {
      out.push(part);
      part = " ";
      size = 1;
      limit = 75;
    }
    part += ch;
    size += n;
  }
  out.push(part);
  return out.join("\r\n");
}

export function calendarFile(reminders: Reminder[], lang: Lang, now: Date): string {
  const url = `${SITE}${localePath(lang, "/")}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Snanify//Reminders//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(NAME[lang])}`,
  ];
  for (const r of reminders.slice(0, MAX_REMINDERS)) {
    const end = new Date(r.at.getTime() + MINUTES * 60_000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${r.id}@snanify.com`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(r.at)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${escapeText(r.title)}`,
      `DESCRIPTION:${escapeText(`${r.body}\n${url}`)}`,
      `URL:${url}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(r.title)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Hands the file to the browser: a phone offers it to its calendar, a desktop saves it. */
export function downloadCalendar(text: string, filename: string): void {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch {
    /* a browser that refuses the download leaves the page as it was */
  }
}
