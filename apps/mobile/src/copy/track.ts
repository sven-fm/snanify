import type { Lang } from "@/shared/app";

/* The consent question, asked once where the law asks it. Plain words on what
   is collected and why. The two answers carry equal weight on the screen. */

type TrackCopy = {
  consent: {
    title: string;
    /** What is collected and what it is used for. */
    line: string;
    /** What stays on the phone. */
    kept: string;
    allow: string;
    /** The quiet answer: the app's own needs and nothing more. */
    needed: string;
  };
};

export const TRACK = {
  en: {
    consent: {
      title: "What Snanify learns about your phone",
      line: "Your phone model, your city and the steps you take in the app. We use them to improve Snanify, and to show advertisers who uses it.",
      kept: "Your names and your sankalp stay on your phone.",
      allow: "Allow",
      needed: "Only what the app needs",
    },
  },
  hi: {
    consent: {
      title: "Snanify आपके फ़ोन के बारे में क्या जानता है",
      line: "आपके फ़ोन का मॉडल, आपका शहर और ऐप में आपके उठाए क़दम। हम इनसे Snanify को बेहतर बनाते हैं और विज्ञापनदाताओं को दिखाते हैं कि इसे कौन इस्तेमाल करता है।",
      kept: "आपके नाम और आपका संकल्प आपके फ़ोन में ही रहते हैं।",
      allow: "अनुमति दीजिए",
      needed: "सिर्फ़ वही जो ऐप को चाहिए",
    },
  },
} satisfies Record<Lang, TrackCopy>;
