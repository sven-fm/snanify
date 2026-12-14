import type { Lang } from "@/lib/locales";

/* The web's own lines on the Patras tab, where the app has none: the page's
   title and description for the browser tab and a shared link. Everything on
   the page itself is the app's (PATRAS, SNAN, TABS). */

type PatrasWebCopy = {
  meta: { title: string; description: string };
  day: { title: string; description: string };
  /** A day this browser holds no Patra for: the page's heading and one line. */
  missing: { title: string; line: string };
};

export const PATRAS_WEB = {
  en: {
    meta: {
      title: "Your Patras",
      description: "Every Sankalp Patra this browser keeps, by month, with the day, the river and the tithi.",
    },
    day: {
      title: "Your Sankalp Patra",
      description: "One morning's Sankalp Patra, kept in this browser, ready to send.",
    },
    missing: {
      title: "A morning kept elsewhere",
      line: "Each Patra stays in the browser that made it. Your Patras lists every one this browser keeps.",
    },
  },
  hi: {
    meta: {
      title: "आपके पत्र",
      description: "इस ब्राउज़र में रखा हर संकल्प पत्र, महीने के क्रम में, दिन, नदी और तिथि के साथ।",
    },
    day: {
      title: "आपका संकल्प पत्र",
      description: "एक सुबह का संकल्प पत्र, इस ब्राउज़र में रखा, भेजने के लिए तैयार।",
    },
    missing: {
      title: "यह सुबह कहीं और रखी है",
      line: "हर पत्र उसी ब्राउज़र में रहता है जिसमें वह बना। इस ब्राउज़र का हर पत्र 'आपके पत्र' में है।",
    },
  },
} satisfies Record<Lang, PatrasWebCopy>;
