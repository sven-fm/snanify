import type { Lang } from "@/lib/locales";

/* The Muhurat tab and its list of coming days. `{city}` is the person's place,
   `{time}` a time on their clock, `{day}` a date, `{from}` and `{to}` the two
   ends of a window. Five switches decide every reminder the app sends: each
   morning, and the evening before a day the person keeps. */

type MuhuratCopy = {
  intro: string;
  remind: string;
  daily: {
    title: string;
    /** The daily reminder at Brahma muhurat, with today's time. */
    brahma: string;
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
    local: string;
    ist: string;
    empty: string;
  };
};

export const MUHURAT = {
  en: {
    intro: "We remind you in the morning, and the evening before a day you keep. {city} times, IST beside them.",
    remind: "Remind me",
    daily: {
      title: "Every morning",
      brahma: "At Brahma muhurat, {time} today",
      brahmaNoTime: "At Brahma muhurat",
      fixed: "Each morning at {time}",
      pick: "or pick a time",
      change: "change the time",
      useBrahma: "or use Brahma muhurat",
      done: "Done",
      hours: "Hour",
      minutes: "Minute",
      earlier: "Earlier",
      later: "Later",
    },
    river: { title: "My river's days", fallback: "The days your river keeps" },
    moon: { title: "Purnima and Amavasya", line: "Full and new moon, twice a month" },
    ekadashi: { title: "Ekadashi", line: "Twice a month", lineNext: "Twice a month, next {day}" },
    festivals: { title: "The great festivals", fallback: "The festivals of the year" },
    upcoming: {
      title: "Coming up",
      back: "Back",
      intro: "The next 60 days.",
      local: "{city} {from} to {to}",
      ist: "IST {from} to {to}",
      empty: "Check again soon.",
    },
  },
  hi: {
    intro: "हम सुबह याद दिलाते हैं, और आपके चुने पर्व से एक शाम पहले भी। समय {city} के, साथ में IST।",
    remind: "मुझे याद दिलाइए",
    daily: {
      title: "हर सुबह",
      brahma: "ब्रह्म मुहूर्त पर, आज {time}",
      brahmaNoTime: "ब्रह्म मुहूर्त पर",
      fixed: "हर सुबह {time} पर",
      pick: "या समय चुनिए",
      change: "समय बदलिए",
      useBrahma: "या ब्रह्म मुहूर्त रखिए",
      done: "पूरा हुआ",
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
      intro: "अगले 60 दिन।",
      local: "{city} {from} से {to}",
      ist: "IST {from} से {to}",
      empty: "थोड़ी देर में फिर देखिए।",
    },
  },
} satisfies Record<Lang, MuhuratCopy>;
