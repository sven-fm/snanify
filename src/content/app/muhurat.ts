import type { Lang } from "@/lib/locales";

/* The Muhurat tab and its list of coming days. `{city}` is the person's place,
   `{time}` a time on their clock, `{day}` a date, `{from}` and `{to}` the two
   ends of a window. Five switches decide every reminder the app sends: each
   morning, and the evening before a day the person keeps. */

type MuhuratCopy = {
  intro: string;
  remind: string;
  /** Shown while the phone blocks the app's notifications: the line, and the press that asks or opens the phone's settings. */
  allow: { line: string; press: string };
  daily: {
    title: string;
    /** The daily reminder at Brahma muhurat, with today's time. */
    brahma: string;
    brahmaTomorrow: string;
    brahmaNoTime: string;
    /** The daily reminder at a time the person picked. */
    fixed: string;
    pick: string;
    /** The same link once a time is set. */
    change: string;
    useBrahma: string;
    done: string;
    hours: string;
    minutes: string;
    earlier: string;
    later: string;
  };
  river: { title: string; fallback: string };
  moon: { title: string; line: string };
  ekadashi: { title: string; line: string; lineNext: string };
  festivals: { title: string; fallback: string };
  upcoming: {
    title: string;
    back: string;
    intro: string;
    /** On the Muhurat tab, always there: opens the list. */
    link: string;
    local: string;
    ist: string;
    empty: string;
  };
};

export const MUHURAT = {
  en: {
    intro: "Turn on the reminders you want. Times are for {city}.",
    remind: "Your reminders",
    allow: { line: "Your phone has notifications off for Snanify. Allow them, and these reminders arrive.", press: "Allow notifications" },
    daily: {
      title: "Every morning",
      brahma: "At Brahma muhurat, {time} today",
      brahmaTomorrow: "At Brahma muhurat, {time} tomorrow",
      brahmaNoTime: "At Brahma muhurat",
      fixed: "Each morning at {time}",
      pick: "Pick another time",
      change: "Change the time",
      useBrahma: "Use Brahma muhurat",
      done: "Done",
      hours: "Hour",
      minutes: "Minute",
      earlier: "Earlier",
      later: "Later",
    },
    river: { title: "My river's festivals", fallback: "The festivals of your river" },
    moon: { title: "Purnima and Amavasya", line: "Full and new moon, twice a month" },
    ekadashi: { title: "Ekadashi", line: "Twice a month", lineNext: "Twice a month, next {day}" },
    festivals: { title: "The great festivals", fallback: "The festivals of the year" },
    upcoming: {
      title: "Coming up",
      back: "Back",
      intro: "Holy days in the next 60 days, each with its Brahma muhurat.",
      link: "See the next 60 days",
      local: "Brahma muhurat in {city}: {from} to {to}",
      ist: "The same hour in India: {from} to {to} IST",
      empty: "Check again soon.",
    },
  },
  hi: {
    intro: "जो रिमाइंडर चाहिए, उन्हें चालू कीजिए। समय {city} के हैं।",
    remind: "आपके रिमाइंडर",
    allow: { line: "आपके फ़ोन में Snanify की सूचनाएँ बंद हैं। इन्हें चालू कीजिए, तब ये रिमाइंडर आएँगे।", press: "सूचनाएँ चालू कीजिए" },
    daily: {
      title: "हर सुबह",
      brahma: "ब्रह्म मुहूर्त पर, आज {time}",
      brahmaTomorrow: "ब्रह्म मुहूर्त पर, कल {time}",
      brahmaNoTime: "ब्रह्म मुहूर्त पर",
      fixed: "रोज़ {time} पर",
      pick: "दूसरा समय चुनिए",
      change: "समय बदलिए",
      useBrahma: "ब्रह्म मुहूर्त रखिए",
      done: "ठीक है",
      hours: "घंटा",
      minutes: "मिनट",
      earlier: "पहले",
      later: "बाद में",
    },
    river: { title: "मेरी नदी के पर्व", fallback: "आपकी नदी के पर्व" },
    moon: { title: "पूर्णिमा और अमावस्या", line: "भरा चाँद और नया चाँद, महीने में दो बार" },
    ekadashi: { title: "एकादशी", line: "महीने में दो बार", lineNext: "महीने में दो बार, अगली {day}" },
    festivals: { title: "बड़े पर्व", fallback: "वर्ष के बड़े पर्व" },
    upcoming: {
      title: "आगे के दिन",
      back: "वापस",
      intro: "अगले 60 दिनों के पर्व, हर एक का ब्रह्म मुहूर्त।",
      link: "अगले 60 दिन देखिए",
      local: "{city} में ब्रह्म मुहूर्त: {from} से {to}",
      ist: "भारत में यही समय: {from} से {to} IST",
      empty: "थोड़ी देर में फिर देखिए।",
    },
  },
} satisfies Record<Lang, MuhuratCopy>;
