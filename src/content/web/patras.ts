import type { Lang } from "@/lib/locales";

/* The web's own lines on the Patras tab, where the app has none: the page's
   title and description for the browser tab and a shared link. Everything on
   the page itself is the app's (PATRAS, SNAN, TABS). */

type PatrasWebCopy = {
  meta: { title: string; description: string };
  day: { title: string; description: string };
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
  },
} satisfies Record<Lang, PatrasWebCopy>;
