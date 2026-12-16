import type { Lang } from "@/lib/locales";
import type { Paksha, PhaseName } from "@/lib/sky";

/* The day's panchang: the card on the Snan tab, the link on the Muhurat tab and
   the Panchang screen. The tithi and nakshatra names are the sky code's own
   bilingual names; these are the words around them. `{time}` is a time on the
   person's clock, `{city}` their place, `{from}` and `{to}` the two ends of a
   window, `{name}` a nakshatra, `{n}` a number, `{until}` the
   filled `until` line, `{weekday}` a day's name in full, `{what}` the
   card's own name ("Today's panchang"), `{tithi}` the tithi with its paksha,
   `{link}` the app's smart link. */

type PanchangCopy = {
  /** The screen's headline. */
  title: string;
  back: string;
  /** The link on the Muhurat tab, and the card's spoken name. */
  link: string;
  /** Under the headline. */
  intro: string;
  /** The phone keeps another clock than the chosen city. */
  introAway: string;
  today: string;
  /** The paksha before the tithi's name: "Shukla Panchami". */
  pakshaShort: Record<Paksha, string>;
  /** The paksha in full, under the tithi on the screen. */
  paksha: Record<Paksha, string>;
  rows: {
    tithi: string;
    nakshatra: string;
    sunrise: string;
    sunset: string;
    brahma: string;
    moonrise: string;
    moonset: string;
    moon: string;
    occasion: string;
  };
  until: string;
  window: string;
  pada: string;
  /** A nakshatra within the ayanamsas' spread of its edge. */
  nearEdge: string;
  /** A nakshatra the ayanamsas name differently. */
  contested: string;
  /** The card's nakshatra, near an edge and contested. */
  cardNear: string;
  cardOr: string;
  /** The card's second small line. */
  cardSun: string;
  /** Where the sun stays below the horizon all day. */
  sunDown: string;
  phases: Record<PhaseName, string>;
  lit: string;
  /** How the tithi, the nakshatra and the moon are read. */
  readAtSunrise: string;
  readAtNoon: string;
  /** The image sent to the family: its name for today and for another day. */
  cardToday: string;
  cardDay: string;
  /** The press that sends it, for today and for another day. */
  sendToday: string;
  sendDay: string;
  /** The press while the image is drawn. */
  sending: string;
  /** The one line that travels with the image, with a city and without one. */
  shareLine: string;
  shareLineHere: string;
};

export const PANCHANG = {
  en: {
    title: "Panchang",
    back: "Back",
    link: "Today's panchang",
    intro: "For {city}. All times are your local time.",
    introAway: "For {city}. All times are on {city}'s clock.",
    today: "Today",
    pakshaShort: { shukla: "Shukla", krishna: "Krishna" },
    paksha: { shukla: "Shukla paksha, the bright half", krishna: "Krishna paksha, the dark half" },
    rows: {
      tithi: "Tithi",
      nakshatra: "Nakshatra",
      sunrise: "Sunrise",
      sunset: "Sunset",
      brahma: "Brahma muhurat",
      moonrise: "Moonrise",
      moonset: "Moonset",
      moon: "The moon",
      occasion: "Your river",
    },
    until: "until {time}",
    window: "{from} to {to}",
    pada: "pada {n}",
    nearEdge: "Close to the edge, {until}",
    contested: "On the edge. By {ayanamsa}, {name}.",
    cardNear: "{name}, near the edge",
    cardOr: "{name} or {other}",
    cardSun: "Sunrise {sunrise}, Brahma muhurat {brahma}",
    sunDown: "The sun stays below the horizon today",
    phases: {
      amavasya: "New moon",
      "waxing-crescent": "Waxing crescent",
      "first-quarter": "First quarter",
      "waxing-gibbous": "Waxing gibbous",
      purnima: "Full moon",
      "waning-gibbous": "Waning gibbous",
      "last-quarter": "Last quarter",
      "waning-crescent": "Waning crescent",
    },
    lit: "{n}% lit",
    readAtSunrise: "Tithi, nakshatra and moon as they stand at sunrise.",
    readAtNoon: "Tithi, nakshatra and moon as they stand at noon.",
    cardToday: "Today's panchang",
    cardDay: "{weekday}'s panchang",
    sendToday: "Send today's panchang",
    sendDay: "Send {weekday}'s panchang",
    sending: "Making the image",
    shareLine: "{what} for {city}: {tithi}. See your own city's panchang each morning, free: {link}",
    shareLineHere: "{what}: {tithi}. See your own city's panchang each morning, free: {link}",
  },
  hi: {
    title: "पंचांग",
    back: "वापस",
    link: "आज का पंचांग",
    intro: "{city} के लिए। सारे समय आपके यहाँ के हैं।",
    introAway: "{city} के लिए। सारे समय {city} की घड़ी के हैं।",
    today: "आज",
    pakshaShort: { shukla: "शुक्ल", krishna: "कृष्ण" },
    paksha: { shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष" },
    rows: {
      tithi: "तिथि",
      nakshatra: "नक्षत्र",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      brahma: "ब्रह्म मुहूर्त",
      moonrise: "चंद्रोदय",
      moonset: "चंद्रास्त",
      moon: "चंद्रमा",
      occasion: "आपकी नदी",
    },
    until: "{time} तक",
    window: "{from} से {to}",
    pada: "चरण {n}",
    nearEdge: "सीमा के निकट, {until}",
    contested: "सीमा पर। {ayanamsa} के अनुसार {name}।",
    cardNear: "{name}, सीमा के निकट",
    cardOr: "{name} या {other}",
    cardSun: "सूर्योदय {sunrise}, ब्रह्म मुहूर्त {brahma}",
    sunDown: "आज सूर्य दिन भर क्षितिज के नीचे रहेगा",
    phases: {
      amavasya: "अमावस्या",
      "waxing-crescent": "बढ़ता चंद्र, पतली कला",
      "first-quarter": "बढ़ता चंद्र, आधा",
      "waxing-gibbous": "बढ़ता चंद्र, आधे से अधिक",
      purnima: "पूर्णिमा",
      "waning-gibbous": "घटता चंद्र, आधे से अधिक",
      "last-quarter": "घटता चंद्र, आधा",
      "waning-crescent": "घटता चंद्र, पतली कला",
    },
    lit: "{n}% प्रकाशित",
    readAtSunrise: "तिथि, नक्षत्र और चंद्रमा सूर्योदय के समय के अनुसार।",
    readAtNoon: "तिथि, नक्षत्र और चंद्रमा दोपहर के समय के अनुसार।",
    cardToday: "आज का पंचांग",
    cardDay: "{weekday} का पंचांग",
    sendToday: "आज का पंचांग भेजिए",
    sendDay: "{weekday} का पंचांग भेजिए",
    sending: "चित्र बन रहा है",
    shareLine: "{city} के लिए {what}: {tithi}। अपने शहर का पंचांग हर सुबह निःशुल्क देखिए: {link}",
    shareLineHere: "{what}: {tithi}। अपने शहर का पंचांग हर सुबह निःशुल्क देखिए: {link}",
  },
} satisfies Record<Lang, PanchangCopy>;
