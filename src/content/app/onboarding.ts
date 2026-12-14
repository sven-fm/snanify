import type { Lang } from "@/lib/locales";
import type { SetupStep } from "@/lib/local/setup-steps";

/* First open: the place, the water, the sheet, the sankalp. One press a screen.
   Where the website's setup (src/content/setup.ts) already has the line, the
   screens read it from setupContent; this file holds only what the app adds. */

type OnboardingCopy = {
  next: string;
  /** The step line at the top, one short word a step, in the order the screens come. */
  steps: Record<SetupStep, string>;
  /** The step line read aloud: "Step 2 of 4: Water". */
  stepOf: string;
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
    /** Under the chosen place when it came from the phone's location. */
    fromLocation: string;
  };
  sheet: {
    title: string;
    hint: string;
    /** In the first name field, empty: the person's own name goes first. */
    yourName: string;
    /** In every name field after it. */
    name: string;
    addPhoto: string;
    photoFailed: string;
  };
  sankalp: { title: string; writeOwn: string; begin: string };
};

export const ONBOARDING = {
  en: {
    next: "Next",
    steps: { place: "City", water: "River", sheet: "Patra", sankalp: "Sankalp" },
    stepOf: "Step {n} of {total}: {step}",
    place: {
      title: "Where do you live?",
      hint: "Type your city and pick it from the list. It sets your sunrise and muhurat times.",
      label: "Your city",
      placeholder: "Type your city",
      useLocation: "Use my location",
      locating: "Finding your location",
      typeInstead: "Type the big city nearest you.",
      nearest: "Try the nearest big city.",
      yourLocation: "Your location",
      fromLocation: "From your location",
    },
    sheet: {
      title: "Your Sankalp Patra",
      hint: "After each snan you send this Sankalp Patra to your family. Your names, a prayer and a photo go on it.",
      yourName: "Your name",
      name: "Name",
      addPhoto: "Add a photograph",
      photoFailed: "Try another photograph.",
    },
    sankalp: { title: "Your sankalp", writeOwn: "Or write your own", begin: "Begin" },
  },
  hi: {
    next: "आगे",
    steps: { place: "शहर", water: "नदी", sheet: "पत्र", sankalp: "संकल्प" },
    stepOf: "{total} में से चरण {n}: {step}",
    place: {
      title: "आप कहाँ रहते हैं?",
      hint: "अपना शहर लिखिए और सूची से चुनिए। इसी से आपका सूर्योदय और मुहूर्त का समय तय होता है।",
      label: "आपका शहर",
      placeholder: "अपना शहर लिखिए",
      useLocation: "मेरी लोकेशन इस्तेमाल कीजिए",
      locating: "आपकी लोकेशन ढूँढ रहे हैं",
      typeInstead: "पास का बड़ा शहर यहाँ लिखिए।",
      nearest: "पास का कोई बड़ा शहर लिखिए।",
      yourLocation: "आपका स्थान",
      fromLocation: "आपकी लोकेशन से",
    },
    sheet: {
      title: "आपका संकल्प पत्र",
      hint: "हर स्नान के बाद आप यह संकल्प पत्र परिवार को भेजते हैं। इस पर आपके नाम, एक प्रार्थना और फ़ोटो आते हैं।",
      yourName: "आपका नाम",
      name: "नाम",
      addPhoto: "फ़ोटो जोड़िए",
      photoFailed: "कोई दूसरी फ़ोटो चुनिए।",
    },
    sankalp: { title: "आपका संकल्प", writeOwn: "या अपने शब्दों में लिखिए", begin: "शुरू कीजिए" },
  },
} satisfies Record<Lang, OnboardingCopy>;
