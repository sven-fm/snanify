import type { Lang } from "@/shared/app";

/* First open: the place, the water, the sheet, the sankalp. One press a screen.
   Where the website's setup (src/content/setup.ts) already has the line, the
   screens read it from setupContent; this file holds only what the app adds. */

type OnboardingCopy = {
  next: string;
  place: {
    title: string;
    hint: string;
    label: string;
    placeholder: string;
    useLocation: string;
    locating: string;
    /** After a refusal or a failed fix: the field takes over. */
    typeInstead: string;
    /** A query with no listed city. */
    nearest: string;
    /** The label for a fix far from every listed city. */
    yourLocation: string;
  };
  sheet: { title: string; addPhoto: string; photoFailed: string };
  sankalp: { title: string; writeOwn: string; begin: string };
};

export const ONBOARDING = {
  en: {
    next: "Next",
    place: {
      title: "Where do you live?",
      hint: "Your sunrise and muhurat times come from here.",
      label: "Your city",
      placeholder: "Type your city",
      useLocation: "Use my location",
      locating: "Finding your location",
      typeInstead: "Type your city here.",
      nearest: "Try the nearest big city.",
      yourLocation: "Your location",
    },
    sheet: {
      title: "Your sheet",
      addPhoto: "Add a photograph",
      photoFailed: "Try another photograph.",
    },
    sankalp: { title: "Your sankalp", writeOwn: "Or write your own", begin: "Begin" },
  },
  hi: {
    next: "आगे",
    place: {
      title: "आप कहाँ रहते हैं?",
      hint: "सूर्योदय और मुहूर्त का समय इसी जगह से आता है।",
      label: "आपका शहर",
      placeholder: "अपना शहर लिखिए",
      useLocation: "मेरा स्थान लीजिए",
      locating: "आपका स्थान ढूँढ रहे हैं",
      typeInstead: "अपना शहर यहाँ लिखिए।",
      nearest: "पास का कोई बड़ा शहर लिखिए।",
      yourLocation: "आपका स्थान",
    },
    sheet: {
      title: "आपका पत्र",
      addPhoto: "फ़ोटो जोड़िए",
      photoFailed: "कोई दूसरी फ़ोटो चुनिए।",
    },
    sankalp: { title: "आपका संकल्प", writeOwn: "या अपना लिखिए", begin: "शुरू कीजिए" },
  },
} satisfies Record<Lang, OnboardingCopy>;
