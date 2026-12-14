import type { Lang } from "@/lib/locales";

/* The Snan tab's web-only lines. The welcome's headline, lines and seal are
   the app's (WELCOME in src/content/app/welcome.ts), the set-up tab speaks
   SNAN, PATRAS and PANCHANG; this holds only what the site adds: the closing
   section under the selling sections a first visitor scrolls, and the names
   the set-up tab gives its sheet and its panchang card. */

type HomeCopy = {
  /** The last section of the welcome. */
  free: { title: string; lede: string; link: string };
  /** The spoken name of today's sheet on the set-up tab. */
  todayAlt: string;
  /** The quiet link to /calendar under the next occasion on the set-up tab. */
  calendar: string;
};

export const HOME = {
  en: {
    free: {
      title: "Free, every morning.",
      lede: "Three minutes with your river. Your sankalp, in your own words. A Sankalp Patra for the family group. All of it yours, on any morning you choose.",
      link: "Begin your first snan",
    },
    todayAlt: "Today's Sankalp Patra",
    calendar: "Every snan date for ninety days",
  },
  hi: {
    free: {
      title: "हर सुबह, मुफ़्त।",
      lede: "आपकी नदी के साथ तीन मिनट। आपका संकल्प, आपके अपने शब्दों में। परिवार के समूह के लिए एक संकल्प पत्र। यह सब आपका है, जिस सुबह आप चाहें।",
      link: "अपना पहला स्नान शुरू कीजिए",
    },
    todayAlt: "आज का संकल्प पत्र",
    calendar: "नब्बे दिनों की हर स्नान तिथि",
  },
} satisfies Record<Lang, HomeCopy>;
