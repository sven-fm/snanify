/* The words on the ads, one place for both the images and Ads Manager.
   Written under CLAUDE.md: no claim that a rite happened, no promised
   outcome, no negative constructions, no em dashes. Under Meta's rules: no
   sentence that tells the reader who they are (religion, origin). */

export const OFFER = {
  diaspora: { en: "Eleven mornings for eleven.", hi: "ग्यारह सुबहें, ग्यारह में।" },
  india: { en: "Eleven mornings for ₹501.", hi: "ग्यारह सुबहें ₹501 में।" },
};

export const STATICS = {
  home: {
    art: "phone",
    img: "patra-916",
    en: {
      kicker: "Sankalp Patra",
      hook: "Send the Ganga home.",
      sub: "Three minutes with the river each morning. Then a Patra with your family's names, ready for the family WhatsApp.",
    },
    hi: {
      kicker: "संकल्प पत्र",
      hook: "गंगा घर भेजिए।",
      sub: "हर सुबह तीन मिनट नदी के साथ। फिर परिवार के नामों वाला पत्र, सीधे परिवार के WhatsApp पर।",
    },
  },
  kartik: {
    art: "sheet",
    img: "patra-45",
    en: {
      kicker: "Kartik snan, 27 Oct to 24 Nov",
      hook: "Kartik with the Ganga, wherever you live.",
      sub: "Three minutes each morning with today's flow at Har Ki Pauri. Your sankalp. A Patra for the family.",
    },
    hi: {
      kicker: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
      hook: "कार्तिक गंगा के साथ, आप जहाँ भी हों।",
      sub: "हर सुबह तीन मिनट, हर की पौड़ी पर आज के प्रवाह के साथ। आपका संकल्प। परिवार के लिए एक पत्र।",
    },
  },
};

/* The video: five captions over the sitting, then the end card. Each caption
   names what is on screen at that moment. */
export const VIDEO = {
  /* PLAIN (17 October 2026): one literal line per segment, so a thumb gets it
     in the first second. The segments are the start screen, the reading, the
     breath, the sankalp hold, and the Patra. */
  en: {
    captions: [
      "Digital Ganga snan.",
      "From home.",
      "3 minutes.",
      "Make your sankalp.",
      "Send it to the family.",
    ],
    end: {
      k: "Kartik snan, 27 Oct to 24 Nov",
      a: "Digital Ganga snan.",
      b: "From home.",
      sub: "3 minutes. Then send it to the family.",
      cta: "Start now",
    },
  },
  hi: {
    captions: [
      "डिजिटल गंगा स्नान।",
      "घर से।",
      "3 मिनट।",
      "अपना संकल्प कीजिए।",
      "परिवार को भेजिए।",
    ],
    end: {
      k: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
      a: "डिजिटल गंगा स्नान।",
      b: "घर से।",
      sub: "3 मिनट। फिर परिवार को भेजिए।",
      cta: "अभी शुरू कीजिए",
    },
  },
};

/* PLAIN, the third Kartik set (17 October 2026). "Dumb is trump": the ad says
   the thing literally in three seconds. Do a digital Ganga snan from home,
   then send it to the family. One idea per ad, huge type, a real screen.
   What goes to the family is the Sankalp Patra (names, river, date); the
   sankalp text itself stays private, so no line promises to share it. */
export const PLAIN = {
  home: {
    en: { a: "Digital Ganga snan.", b: "From home.", sub: "3 minutes on your phone." },
    hi: { a: "डिजिटल गंगा स्नान।", b: "घर से।", sub: "फ़ोन पर 3 मिनट।" },
  },
  send: {
    en: { a: "Do your snan.", b: "Send it to the family.", chat: "Family", caption: "Ganga snan this morning" },
    hi: { a: "स्नान कीजिए।", b: "परिवार को भेजिए।", chat: "परिवार", caption: "आज सुबह गंगा स्नान" },
  },
  steps: {
    en: { title: "Ganga snan from home", steps: ["Pick your river", "Sit 3 minutes", "Send to family"] },
    hi: { title: "घर से गंगा स्नान", steps: ["नदी चुनिए", "तीन मिनट बैठिए", "परिवार को भेजिए"] },
  },
  cta: { en: "Start now", hi: "अभी शुरू कीजिए" },
};

/* The words in Ads Manager for the plain set. {offer} takes the market's
   line from OFFER. */
export const PLAIN_TEXT = {
  en: {
    primary: [
      "Do a digital Ganga snan from home. 3 minutes on your phone. Then send it to the family. Start now.",
      "Kartik snan from home. 3 minutes with the Ganga, then send it to the family group. {offer}",
      "Ganga snan from home: pick your river, sit 3 minutes, send it to the family. Start now.",
    ],
    headlines: ["Digital Ganga snan, from home", "3 minutes. Then send it home.", "Start your snan now"],
    description: "Kartik snan, 27 Oct to 24 Nov",
  },
  hi: {
    primary: [
      "घर से डिजिटल गंगा स्नान कीजिए। फ़ोन पर 3 मिनट। फिर परिवार को भेजिए। अभी शुरू कीजिए।",
      "घर से कार्तिक स्नान। गंगा के साथ 3 मिनट, फिर परिवार के समूह में भेजिए। {offer}",
      "घर से गंगा स्नान: नदी चुनिए, 3 मिनट बैठिए, परिवार को भेजिए। अभी शुरू कीजिए।",
    ],
    headlines: ["घर से डिजिटल गंगा स्नान", "3 मिनट। फिर घर भेजिए।", "अभी स्नान शुरू कीजिए"],
    description: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
  },
};

/* The campaign layer: bazaar print, kept off the site (DESIGNSYSTEM.md,
   Campaigns). Matchbox and signboard are for scroll-stopping ads and the
   price story; calendar art is for festival days. Same two rules as every
   word above. `seal` is the price as a label: the figure, and what it buys. */
export const SEAL = {
  diaspora: {
    en: { big: "11", small: "mornings for eleven" },
    hi: { big: "11", small: "सुबहें, ग्यारह में" },
  },
  india: {
    en: { big: "₹501", small: "for eleven mornings" },
    hi: { big: "₹501", small: "में ग्यारह सुबहें" },
  },
};

export const CAMPAIGN = {
  matchbox: {
    en: {
      brand: "Sankalp brand",
      name: "Ganga snan",
      tagline: "Three minutes, six rivers",
      hook: "Send the Ganga home.",
    },
    hi: {
      brand: "संकल्प छाप",
      name: "गंगा स्नान",
      tagline: "तीन मिनट, छह नदियाँ",
      hook: "गंगा घर भेजिए।",
    },
  },
  signboard: {
    en: {
      top: "Ganga",
      bottom: "snan",
      line: "wherever you live",
      hook: "Send the Ganga home.",
      sub: "Three minutes each morning. Then a sheet with the family's names, straight to WhatsApp.",
    },
    hi: {
      top: "गंगा",
      bottom: "स्नान",
      line: "आप जहाँ भी हों",
      hook: "गंगा घर भेजिए।",
      sub: "हर सुबह तीन मिनट। फिर परिवार के नामों वाला पत्र, सीधे WhatsApp पर।",
    },
  },
  /* Kartik 2026. A festival day gets its own entry here, with its own dates. */
  calendar: {
    en: {
      samvat: "Samvat 2083",
      title: "Kartik snan",
      dates: "27 October to 24 November",
      line: "Three minutes with the Ganga each morning, wherever you live.",
    },
    hi: {
      samvat: "संवत् 2083",
      title: "कार्तिक स्नान",
      dates: "27 अक्टूबर से 24 नवंबर",
      line: "हर सुबह तीन मिनट गंगा के साथ, आप जहाँ भी हों।",
    },
  },
};

/* LOUD, the second Kartik set (15 October 2026): the same three styles turned
   all the way up, built to stop a thumb. Same two rules: no rite claimed, no
   outcome promised. The only urgency is the real one, Kartik's own dates.
   Capitals are set by the template, so the words here are written plainly. */
export const LOUD = {
  signboard: {
    en: {
      top: "Ganga",
      bottom: "snan",
      band: "Every morning. Three minutes. Wherever you live.",
      cta: "Start now",
    },
    hi: {
      top: "गंगा",
      bottom: "स्नान",
      band: "हर सुबह। तीन मिनट। आप जहाँ भी हों।",
      cta: "अभी आरंभ कीजिए",
    },
  },
  matchbox: {
    en: {
      hook: "Send the Ganga home.",
      brand: "Sankalp brand",
      number: "No. 11",
      name: "Ganga snan",
      tagline: "Three minutes with the river",
      cta: "Start now",
    },
    hi: {
      hook: "गंगा घर भेजिए।",
      brand: "संकल्प छाप",
      number: "नं. 11",
      name: "गंगा स्नान",
      tagline: "नदी के साथ तीन मिनट",
      cta: "अभी आरंभ कीजिए",
    },
  },
  calendar: {
    en: {
      sash: "Starts 27 October",
      title: "Kartik snan",
      sub: "Every morning of Kartik with the Ganga",
      line: "Three minutes at Har Ki Pauri, from wherever you live. Then the family gets a sheet with their names on it.",
      cta: "Start now",
    },
    hi: {
      sash: "27 अक्टूबर से",
      title: "कार्तिक स्नान",
      sub: "कार्तिक की हर सुबह गंगा के साथ",
      line: "हर की पौड़ी पर तीन मिनट, आप जहाँ भी हों। फिर परिवार को उनके नामों वाला पत्र।",
      cta: "अभी आरंभ कीजिए",
    },
  },
};

/* The words in Ads Manager for the loud set: primary texts (Meta rotates
   them), headlines and the description, per language. India swaps in ₹501
   through OFFER. */
export const LOUD_TEXT = {
  en: {
    primary: [
      "Kartik starts 27 October. Sit with the Ganga every morning of it, wherever you live. Three minutes: today's flow at Har Ki Pauri, a breath with the river, your own sankalp. Then the family gets a Sankalp Patra with their names on it. {offer} Start now.",
      "Ganga snan. Three minutes. Every morning. Your first one can be today, and the sheet reaches the family WhatsApp before your chai.",
      "{offer} Your first morning with the Ganga starts the moment you do.",
      "Send the Ganga home this Kartik. Your family's names beside today's river, on one sheet, ready for WhatsApp. Start now.",
    ],
    headlines: ["Start your Ganga snan now", "Kartik starts 27 October", "Eleven mornings for eleven", "Send the Ganga home"],
    description: "Kartik snan, 27 Oct to 24 Nov",
  },
  hi: {
    primary: [
      "कार्तिक 27 अक्टूबर से है। उसकी हर सुबह गंगा के साथ बैठिए, आप जहाँ भी हों। तीन मिनट: हर की पौड़ी पर आज का प्रवाह, नदी के साथ साँस, आपका अपना संकल्प। फिर परिवार को उनके नामों वाला संकल्प पत्र। {offer} अभी आरंभ कीजिए।",
      "गंगा स्नान। तीन मिनट। हर सुबह। पहली सुबह आज ही हो सकती है, और पत्र चाय से पहले परिवार के WhatsApp पर।",
      "इस कार्तिक गंगा घर भेजिए। आज की नदी के साथ परिवार के नाम, एक पत्र पर। अभी आरंभ कीजिए।",
    ],
    headlines: ["अभी गंगा स्नान आरंभ कीजिए", "कार्तिक 27 अक्टूबर से", "ग्यारह सुबहें, ग्यारह में", "गंगा घर भेजिए"],
    description: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
  },
};

/* V3, the fourth Kartik set (19 October 2026), cut from the sitting recorded
   on 19 October in the v3 design. The video plays the real app full width
   under one caption per part, in the order the morning runs: the start
   screen, the reading, the breath, the sankalp held, the stillness, the
   mark, the Patra. The carousel walks the same morning one card per swipe. */
export const V3 = {
  en: {
    kicker: "Kartik snan, 27 Oct to 24 Nov",
    captions: [
      "Ganga snan.\nFrom home.",
      "Today's Ganga.",
      "Breathe with it.",
      "Hold your sankalp.",
      "Be still.",
      "3 minutes. Done.",
      "Send it to the family.",
    ],
    cards: [
      { screen: "start", t: "Ganga snan.\nFrom home.", sub: "3 minutes on your phone." },
      { screen: "reading", n: 1, t: "See today's Ganga." },
      { screen: "breath", n: 2, t: "Breathe with it." },
      { screen: "hold", n: 3, t: "Hold your sankalp." },
      { screen: "mark", t: "3 minutes. Done." },
      { screen: "patra", t: "Send it to the family." },
    ],
    headlines: [
      "Ganga snan from home",
      "Today's flow at Har Ki Pauri",
      "Breathe with the river",
      "Your own sankalp",
      "3 minutes, every morning",
      "Your family's names on it",
      "{offerhead}",
    ],
  },
  hi: {
    kicker: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
    captions: [
      "घर से गंगा स्नान।",
      "आज की गंगा।",
      "नदी के साथ साँस।",
      "अपना संकल्प कीजिए।",
      "शांत बैठिए।",
      "3 मिनट। स्नान पूरा।",
      "परिवार को भेजिए।",
    ],
    cards: [
      { screen: "start", t: "घर से गंगा स्नान।", sub: "फ़ोन पर 3 मिनट।" },
      { screen: "reading", n: 1, t: "आज की गंगा देखिए।" },
      { screen: "breath", n: 2, t: "नदी के साथ साँस लीजिए।" },
      { screen: "hold", n: 3, t: "अपना संकल्प कीजिए।" },
      { screen: "mark", t: "3 मिनट। स्नान पूरा।" },
      { screen: "patra", t: "परिवार को भेजिए।" },
    ],
    headlines: [
      "घर से गंगा स्नान",
      "हर की पौड़ी पर आज का प्रवाह",
      "नदी के साथ साँस",
      "आपका अपना संकल्प",
      "हर सुबह 3 मिनट",
      "परिवार के नाम, एक पत्र पर",
      "{offerhead}",
    ],
  },
};

/* The headline form of the offer, for a carousel card or Ads Manager. */
export const OFFER_HEAD = {
  diaspora: { en: "Eleven mornings for eleven", hi: "ग्यारह सुबहें, ग्यारह में" },
  india: { en: "Eleven mornings for ₹501", hi: "ग्यारह सुबहें ₹501 में" },
};

/* The words in Ads Manager for V3. The price and Kartik's real start date
   carry the urgency; {offer} takes the market's line from OFFER. */
export const V3_TEXT = {
  en: {
    primary: [
      "Kartik starts 27 October. Do your Ganga snan from home, every morning: see today's river, breathe with it, make your sankalp. 3 minutes on your phone. Then send the family a Sankalp Patra with their names on it. {offer} Start now.",
      "Ganga snan from home. 3 minutes on your phone. Then send it to the family. {offer}",
      "Your Ganga, this morning. 3 minutes with the river, wherever you live. Start now.",
    ],
    headlines: ["Ganga snan from home", "Kartik starts 27 October", "{offerhead}", "3 minutes. Then send it home."],
    description: "Kartik snan, 27 Oct to 24 Nov",
  },
  hi: {
    primary: [
      "कार्तिक 27 अक्टूबर से है। हर सुबह घर से गंगा स्नान: आज की नदी देखिए, उसके साथ साँस लीजिए, अपना संकल्प कीजिए। फ़ोन पर 3 मिनट। फिर परिवार को उनके नामों वाला संकल्प पत्र भेजिए। {offer} अभी शुरू कीजिए।",
      "घर से गंगा स्नान। फ़ोन पर 3 मिनट। फिर परिवार को भेजिए। {offer}",
      "आपकी गंगा, आज सुबह। नदी के साथ 3 मिनट, आप जहाँ भी हों। अभी शुरू कीजिए।",
    ],
    headlines: ["घर से गंगा स्नान", "कार्तिक 27 अक्टूबर से", "{offerhead}", "3 मिनट। फिर घर भेजिए।"],
    description: "कार्तिक स्नान, 27 अक्टूबर से 24 नवंबर",
  },
};
