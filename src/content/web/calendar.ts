import type { Lang } from "@/lib/locales";

/* /calendar: the next ninety days of bathing days as one page, every row a
   link to its occasion. Written for the way people search for the season
   ahead ("snan dates 2027", "magh mela 2027 snan date"), and for the reader
   on a phone who wants the list and nothing between them and it. */

type CalendarCopy = {
  /** The search title; {year} is the year most rows fall in. Under 60. */
  title: string;
  /** The description with the first names filled in; tried longest first. */
  description: (names: readonly string[]) => readonly string[];
  head: { title: string; accent: string };
  lede: string;
  /** The row's waters, before the list. */
  waters: string;
  /** The mark on a row whose page carries a long read. */
  longRead: string;
  /** The tithi at sunrise, for a row decided at sunrise. */
  atSunrise: string;
  monthly: string;
  monthlyLink: string;
  empty: string;
  /** The quiet link on /muhurat. */
  link: string;
  crumb: string;
};

export const CALENDAR_WEB = {
  en: {
    title: "Snan Dates {year}: Bathing Calendar, Next 90 Days",
    description: (names) => [
      `Snan dates for the next 90 days: ${names.slice(0, 4).join(", ")}. Each with its tithi, the waters that keep it, and its own page.`,
      `Snan dates for the next 90 days: ${names.slice(0, 3).join(", ")}. Each with its tithi, the waters that keep it, and its own page.`,
      `Snan dates for the next 90 days: ${names.slice(0, 2).join(", ")}. Each with its tithi and the waters that keep it.`,
    ],
    head: { title: "{accent} for the next ninety days", accent: "Snan dates" },
    lede: "The great bathing days from today to {to}, computed at the ghat's own sunrise. Tap a day for its windows, its story and the time in your city.",
    waters: "Kept at",
    longRead: "Long read",
    atSunrise: "{tithi} at sunrise",
    monthly: "Ekadashi, Purnima, Amavasya and Sankranti come every month as well.",
    monthlyLink: "The monthly rhythm",
    empty: "The next great bathing day falls after these ninety days.",
    link: "The next ninety days, as one list",
    crumb: "Snan dates",
  },
  hi: {
    title: "स्नान तिथियाँ {year}: अगले 90 दिनों का स्नान कैलेंडर",
    description: (names) => [
      `अगले 90 दिनों की स्नान तिथियाँ: ${names.slice(0, 4).join(", ")}। हर दिन की तिथि, उसे रखने वाले घाट, और उसका अपना पृष्ठ।`,
      `अगले 90 दिनों की स्नान तिथियाँ: ${names.slice(0, 3).join(", ")}। हर दिन की तिथि, उसे रखने वाले घाट, और उसका अपना पृष्ठ।`,
      `अगले 90 दिनों की स्नान तिथियाँ: ${names.slice(0, 2).join(", ")}। हर दिन की तिथि और उसे रखने वाले घाट।`,
    ],
    head: { title: "अगले नब्बे दिनों की {accent}", accent: "स्नान तिथियाँ" },
    lede: "आज से {to} तक के बड़े स्नान-पर्व, घाट के अपने सूर्योदय से गिने हुए। किसी दिन को छुइए, और उसकी बेलाएँ, उसकी कथा और आपके शहर का समय देखिए।",
    waters: "घाट",
    longRead: "विस्तार से",
    atSunrise: "सूर्योदय पर {tithi}",
    monthly: "एकादशी, पूर्णिमा, अमावस्या और संक्रांति हर महीने भी आती हैं।",
    monthlyLink: "हर महीने का क्रम",
    empty: "अगला बड़ा स्नान-पर्व इन नब्बे दिनों के बाद पड़ता है।",
    link: "अगले नब्बे दिन, एक सूची में",
    crumb: "स्नान तिथियाँ",
  },
} satisfies Record<Lang, CalendarCopy>;
