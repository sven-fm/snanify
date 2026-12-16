import type { Lang } from "@/lib/locales";

/* The reminders: what each local notification says, the next-occasion card's
   window line, and the screen after the first snan. `{river}` is the person's
   water, `{occasion}` the occasion's own name, `{tithi}` the day's tithi with
   its paksha, `{time}` a time on the person's clock, `{from}` and `{to}` the
   two ends of a window. A time arrives whole from src/lib/clock.ts, "5:41 AM"
   or "सुबह 5:41", so a Hindi line never adds its own सुबह beside it. Every
   notification line fits a lock screen. A reminder names the hour and the day; it promises nothing and reports nothing done. */

type RemindersCopy = {
  /** The Android notification channel, as the phone's settings list it. */
  channel: string;
  notify: {
    /** The daily reminder at the start of Brahma muhurat. */
    brahmaTitle: string;
    /** The daily reminder at a time the person picked. */
    fixedTitle: string;
    /** The daily body, with that day's tithi. */
    dailyBody: string;
    /** An occasion that is one day. */
    dayTitle: string;
    /** The first day of an occasion that runs for days. */
    spanTitle: string;
    occasionBody: string;
    /** The evening before an occasion that is one day. */
    eveningTitle: string;
    /** The evening before the first day of an occasion that runs for days. */
    eveningSpanTitle: string;
    /** Tomorrow's Brahma muhurat on the person's clock. */
    eveningBody: string;
  };
  /** The next-occasion card's window, "Brahma muhurat 5:41 AM to 6:27 AM". */
  window: string;
  afterSnan: {
    title: string;
    line: string;
    /** The same line when the person picked a fixed time. */
    lineFixed: string;
    /** The row when the time is unknown: a morning without a sunrise to count from. */
    dailyNoTime: string;
    titleNoTime: string;
    lineNoTime: string;
    /** With the daily reminder off: the river's days remain. */
    titleDays: string;
    lineDays: string;
    daily: string;
    remind: string;
    notNow: string;
    /** Before the first snan: the headline names the hour, the line says the snan comes next. */
    before: {
      title: string;
      titleNoTime: string;
      next: string;
      remind: string;
      begin: string;
    };
  };
};

export const REMINDERS = {
  en: {
    channel: "Reminders",
    notify: {
      brahmaTitle: "Brahma muhurat begins",
      fixedTitle: "Your snan",
      dailyBody: "{tithi}. Your {river} snan, three minutes from home.",
      dayTitle: "{occasion} today",
      spanTitle: "{occasion} begins today",
      occasionBody: "Brahma muhurat begins. Your {river} snan, three minutes from home.",
      eveningTitle: "Tomorrow: {occasion}",
      eveningSpanTitle: "{occasion} begins tomorrow",
      eveningBody: "Brahma muhurat begins at {time}. Your {river} snan, three minutes from home.",
    },
    window: "Brahma muhurat {from} to {to}",
    afterSnan: {
      title: "Tomorrow at {time}.",
      line: "A reminder each morning at Brahma muhurat, {time} where you are.",
      lineFixed: "A reminder each morning at {time}.",
      daily: "Every morning, {time}",
      dailyNoTime: "Every morning",
      titleNoTime: "Every morning.",
      lineNoTime: "A reminder each morning at Brahma muhurat.",
      titleDays: "On your river's festivals.",
      lineDays: "A reminder at Brahma muhurat on the {river}'s festival days.",
      remind: "Remind me",
      notNow: "Not now",
      before: {
        title: "Every morning at {time}.",
        titleNoTime: "Every morning.",
        next: "Your first snan begins next.",
        remind: "Remind me, then begin",
        begin: "Begin the snan",
      },
    },
  },
  hi: {
    channel: "रिमाइंडर",
    notify: {
      brahmaTitle: "ब्रह्म मुहूर्त शुरू हुआ",
      fixedTitle: "आपका स्नान",
      dailyBody: "{tithi}। आपका {river} स्नान, घर से तीन मिनट।",
      dayTitle: "आज {occasion}",
      spanTitle: "{occasion} आज से",
      occasionBody: "ब्रह्म मुहूर्त शुरू हुआ। आपका {river} स्नान, घर से तीन मिनट।",
      eveningTitle: "कल {occasion}",
      eveningSpanTitle: "{occasion} कल से",
      eveningBody: "कल ब्रह्म मुहूर्त {time} पर। आपका {river} स्नान, घर से तीन मिनट।",
    },
    window: "ब्रह्म मुहूर्त {from} से {to}",
    afterSnan: {
      title: "कल {time} पर।",
      line: "हर सुबह ब्रह्म मुहूर्त पर एक रिमाइंडर, आपके यहाँ {time} पर।",
      lineFixed: "रोज़ {time} पर एक रिमाइंडर।",
      daily: "रोज़ {time}",
      dailyNoTime: "हर सुबह",
      titleNoTime: "हर सुबह।",
      lineNoTime: "हर सुबह ब्रह्म मुहूर्त पर एक रिमाइंडर।",
      titleDays: "आपकी नदी के पर्वों पर।",
      lineDays: "{river} के पर्वों पर ब्रह्म मुहूर्त में एक रिमाइंडर।",
      remind: "मुझे याद दिलाइए",
      notNow: "अभी नहीं",
      before: {
        title: "रोज़ {time} पर।",
        titleNoTime: "हर सुबह।",
        next: "इसके बाद आपका पहला स्नान शुरू होगा।",
        remind: "याद दिलाइए, फिर शुरू कीजिए",
        begin: "स्नान शुरू कीजिए",
      },
    },
  },
} satisfies Record<Lang, RemindersCopy>;

/** Fill `{key}` slots in a line. */
export function fill(line: string, values: Record<string, string>): string {
  return line.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

/** The after-snan screen's headline, line and row: the daily reminder's time when there is one, the river's days when it is off. */
export function afterSnanWords(
  lang: Lang,
  { daily, fixed, time, river, before = false }: { daily: boolean; fixed: boolean; time: string | null; river: string; before?: boolean },
): { title: string; line: string; row: string } {
  const c = REMINDERS[lang].afterSnan;
  if (before) {
    // Before the first snan the line ends on what comes next, and the hour is the daily one.
    const words = afterSnanWords(lang, { daily, fixed, time, river });
    const title = daily ? (time ? fill(c.before.title, { time }) : c.before.titleNoTime) : words.title;
    return { title, line: `${words.line} ${c.before.next}`, row: words.row };
  }
  const row = time ? fill(c.daily, { time }) : c.dailyNoTime;
  if (!daily) return { title: c.titleDays, line: fill(c.lineDays, { river }), row };
  if (!time) return { title: c.titleNoTime, line: c.lineNoTime, row };
  return { title: fill(c.title, { time }), line: fill(fixed ? c.lineFixed : c.line, { time }), row };
}
