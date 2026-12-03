import type { Lang } from "@/shared/app";

/* The consent question, asked once where the law asks it. Plain words on what
   is collected and why, and on what the basics are. The two answers are two
   presses of the same size and style. */

type TrackCopy = {
  consent: {
    title: string;
    /** What is collected and what it is used for. */
    line: string;
    /** What stays on the phone, true signed in or signed out. */
    kept: string;
    /** What the basics are, the data that goes out whatever the answer. */
    basics: string;
    allow: string;
    /** The second answer: the basics alone. */
    needed: string;
  };
};

export const TRACK = {
  en: {
    consent: {
      title: "What Snanify learns about your phone",
      line: "Your phone model, your city and the steps you take in the app. We use them to improve Snanify, and to show advertisers who uses it.",
      kept: "Your names, your sankalp and your photograph stay on your phone until you save them to an account.",
      allow: "Allow",
      basics: "The basics are your country, phone type, system version, app version, language, time zone, where you installed the app from and how you use the app. Your IP address, city and phone model stay with you.",
      needed: "Only the basics",
    },
  },
  hi: {
    consent: {
      title: "Snanify आपके फ़ोन के बारे में क्या जानता है",
      line: "आपके फ़ोन का मॉडल, आपका शहर और ऐप में आपके उठाए क़दम। हम इनसे Snanify को बेहतर बनाते हैं और विज्ञापनदाताओं को दिखाते हैं कि इसे कौन इस्तेमाल करता है।",
      kept: "आपके नाम, आपका संकल्प और आपकी तस्वीर आपके फ़ोन में ही रहते हैं, जब तक आप इन्हें किसी खाते में सहेज न लें।",
      allow: "अनुमति दीजिए",
      basics: "बुनियादी जानकारी यह है: आपका देश, फ़ोन का प्रकार, सिस्टम का संस्करण, ऐप का संस्करण, भाषा, समय क्षेत्र, ऐप कहाँ से इंस्टॉल हुआ और ऐप का इस्तेमाल। आपका IP पता, शहर और फ़ोन का मॉडल आपके पास ही रहते हैं।",
      needed: "सिर्फ़ बुनियादी जानकारी",
    },
  },
} satisfies Record<Lang, TrackCopy>;
