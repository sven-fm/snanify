import type { LandingCopy } from "./en";
import { operatorLine } from "@/content/operator";

/** Hindi. Devanagari numerals where a printed panchang would set them, and
    Latin digits wherever a figure must stay checkable against the model's own
    published value. The brand stays Latin: one mark, not two. `footer.rights`
    used to read "© 2026 Snanify", which read close to "Bath-ify". */
export const hi = {
  htmlLang: "hi",
  dir: "ltr" as const,
  meta: {
    title: "Snanify, नदी आप तक आती है",
    description:
      "पंचांग की बताई घड़ी पर उस नदी के साथ तीन मिनट बैठिए जिसके पास आप बड़े हुए। छह पवित्र नदियाँ, सजीव, और हर दिन का मुहूर्त।",
  },
  share: "एक डिजिटल स्नान। उस नदी के साथ तीन मिनट जिसके पास आप बड़े हुए, और घर भेजने के लिए एक पत्र।",
  themeLabel: "थीम बदलिए",
  langLabel: "भाषा",
  nav: {
    rivers: "पवित्र जल",
    muhurat: "मुहूर्त",
    cta: "शुरू",
    menu: "मेन्यू",
    profile: "आपका खाता",
    snanSettings: "आपका स्नान",
    signOut: "बाहर निकलिए",
  },
  edition: "संवत् {samvat}",
  hero: {
    title: "आपका {river} स्नान। घर से।",
    band: "बस 3 मिनट। फिर परिवार को भेजिए।",
    pitch: "नदी के साथ साँस लीजिए, जैसे वह आज सुबह बह रही है। अपना संकल्प कीजिए।",
    push: "आज ही पहला स्नान कीजिए!",
    ctaPrimary: "अभी स्नान शुरू कीजिए",
    card: {
      muhurat: "अगला मुहूर्त",
      link: "छहों जल देखिए",
    },
  },
  rivers: {
    title: "अपनी नदी चुनिए",
    lede: "जिसके पास आप बड़े हुए, या जिसमें आपके परिवार ने स्नान किया। हर नदी का अपना पृष्ठ है, आज के प्रवाह और घाट के पंचांग के साथ।",
  },
  sheet: {
    title: "यह सुबह घर भेजिए।",
    lede: "हर स्नान एक संकल्प पत्र पर पूरा होता है: आपके परिवार के नाम, उस सुबह की नदी, तिथि और घड़ी। वह परिवार के समूह के लिए तैयार खुलता है।",
  },
  specimen: {
    label: "नमूना",
    alt: "एक संकल्प पत्र, जैसा वह फ़ोन पर पहुँचता है: दो नाम, हरिद्वार में गंगा, आज का प्रवाह और स्थान।",
    caption: "एक पत्र, जैसा वह परिवार के समूह में पहुँचता है, आज गंगा के अपने आँकड़े से बना।",
  },
  notFound: {
    code: "404",
    title: "यह घाट कहीं और चला गया।",
    head: { title: "यह {accent} कहीं और चला गया।", accent: "घाट" },
    lede: "नदी ने रास्ता बदला, या कड़ी ने। छहों जल वहीं हैं जहाँ सदा थे।",
    cta: "नदी की ओर लौटिए",
  },
  footer: {
    tagline: "विश्वभर के भारतीयों के लिए डिजिटल स्नान।",
    cols: [
      { h: "साधना", links: ["स्नान", "सेटिंग्स", "हम कौन हैं"] },
      { h: "संदर्भ", links: ["पंचांग", "अभी की नदियाँ", "पवित्र जल", "मुहूर्त", "प्रश्न"] },
      { h: "कानूनी", links: ["गोपनीयता", "शर्तें"] },
    ],
    made: "प्रयागराज और बर्लिन",
    rights: "© 2026 Snanify",
    operator: `संचालक: ${operatorLine("hi")}`,
  },
} satisfies LandingCopy;
