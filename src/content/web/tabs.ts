import type { Lang } from "@/lib/locales";

/* The Rivers and Muhurat tabs on the web: the lines the app does not carry.
   The phone rings its own reminders; a browser hands them to the person's
   calendar as one file. Everything else on these tabs is the app's copy
   (RIVERS_COPY, MUHURAT, SNAN). */

type TabsCopy = {
  calendar: {
    /** The one press under the reminder switches. */
    add: string;
    /** Under the press: what the file holds. */
    line: string;
    /** After the press. */
    done: string;
    /** Every switch is off: the press waits for one. */
    empty: string;
    filename: string;
  };
  /** The daily reminder's time field, for a screen reader. */
  time: string;
  /** The press for someone whose sheet is not set up yet. */
  start: string;
};

export const TABS_WEB = {
  en: {
    calendar: {
      add: "Add to my calendar",
      line: "One file holds the next 30 days. Your calendar rings at each reminder.",
      done: "Open the file, and your calendar keeps the reminders. After a change, add it again.",
      empty: "Turn on a reminder above, then add it to your calendar.",
      filename: "snanify-reminders.ics",
    },
    time: "Reminder time",
    start: "Choose your water first",
  },
  hi: {
    calendar: {
      add: "मेरे कैलेंडर में जोड़िए",
      line: "एक फ़ाइल में अगले 30 दिन। हर रिमाइंडर पर आपका कैलेंडर बजेगा।",
      done: "फ़ाइल खोलिए, रिमाइंडर आपके कैलेंडर में आ जाएँगे। कुछ बदलें तो फ़ाइल फिर से जोड़िए।",
      empty: "ऊपर कोई रिमाइंडर चालू कीजिए, फिर उसे कैलेंडर में जोड़िए।",
      filename: "snanify-reminders.ics",
    },
    time: "रिमाइंडर का समय",
    start: "पहले अपना जल चुनिए",
  },
} satisfies Record<Lang, TabsCopy>;
