import type { LongRead } from "./types";

/* ---------------------------------------------------------------------------
   Makar Sankranti 2027, Friday 15 January, the sun crossing at 21:15 IST on
   the 14th. Written from docs/research/occasions/makar-sankranti-2027.md and
   nothing else; the date and the crossing from src/lib/occasions.ts and
   docs/panchang-check.md, the Haridwar list's 14 January named beside them
   with its source. The do-not-use list holds: Bhishma's death kept in the
   bright half of Magha, Surya and Shani left out, the solstice kept apart,
   "always 14 January" left out, the Padma Purana and the Mahabharata
   reported as what they say, crowd figures attributed to whoever counted.
   --------------------------------------------------------------------------- */

export const makarSankranti2027: LongRead = {
  slug: "makar-sankranti-2027",
  published: "2026-12-14",
  modified: "2026-12-14",

  en: {
    title: "Makar Sankranti 2027: 14 or 15 January? Snan Time",
    description:
      "The sun enters Makara at 21:15 IST on 14 January 2027, after sunset, so the snan is Friday 15 January. Why some lists say the 14th.",
    dek: "Makar Sankranti is a bathing day set by the sun, and in 2027 it comes with a question: the 14th or the 15th? The answer is the morning of Friday 15 January. Here is why, with the story, the six waters and the hour in your own city.",
    sections: [
      {
        id: "when",
        heading: "When is Makar Sankranti 2027: 14 or 15 January?",
        question: true,
        body: [
          {
            kind: "p",
            text: "Makar Sankranti 2027 is kept on Friday 15 January. The sun enters sidereal Makara at 21:15 IST on Thursday 14 January.",
            sources: ["engine", "panchangCheck"],
          },
          {
            kind: "p",
            text: "That crossing comes after sunset. By the rule the almanacs follow, the punya kaal and the bath move to the next sunrise, so the morning of the 15th is the day. Drik Panchang prints the same: 15 January, with the crossing at 21:14 IST.",
            sources: ["panchangCheck", "drik2027"],
          },
          {
            kind: "p",
            text: "Some lists give 14 January. The Uttarakhand government's list for the Haridwar Kumbh 2027 is one of them. Almanacs print one date or the other because the crossing lands after sunset: some give the civil date of the moment itself, others the next sunrise.",
            sources: ["outlook", "telangana", "drik2027"],
          },
          {
            kind: "p",
            text: "Both dates are in living use. In 2026 the Prayagraj mela counted bathers on the 14th and on the 15th, and named those who keep the 14th by custom.",
            sources: ["theprint85"],
          },
          {
            kind: "p",
            text: "In 2028 the crossing comes at 03:27 IST on 15 January, before sunrise, and both reckonings meet on the 15th.",
            sources: ["panchangCheck"],
          },
        ],
      },
      {
        id: "snan-time",
        heading: "Snan time in your city",
        body: [
          {
            kind: "p",
            text: "The bath belongs to the morning of the 15th, in Brahma muhurat: a window of about 48 minutes that closes 48 minutes before sunrise. The table gives that window and the sunrise at three of the waters and in cities abroad, each worked out at its own place, with the moment of the crossing on the local clock.",
            sources: ["record", "engine"],
          },
          { kind: "data", slot: "windows" },
          {
            kind: "p",
            text: "In the Americas and in Europe the crossing falls on the 14th, in daylight. The table shows it on your own clock, beside the morning of the 15th that India keeps.",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "why",
        heading: "Why the sun decides the date",
        body: [
          {
            kind: "p",
            text: "Makar Sankranti follows the sun. It is the sun's entry into the sign of Makara, counted against the fixed stars, so it holds to the same days of January while the lunar festivals move around it.",
            sources: ["record", "drikInfo"],
          },
          {
            kind: "p",
            text: "It is a different day from the winter solstice, which comes in December. The gap is the work of precession: the tropical zodiac shifts by about one degree in 72 years.",
            sources: ["imsc", "wikiUttarayan"],
          },
          {
            kind: "p",
            text: "The drift is slow and steady. Drik Panchang gives 9 January for Makar Sankranti in the year 1600 and 23 January in 2600.",
            sources: ["drikInfo"],
          },
          {
            kind: "p",
            text: "Our crossing times come from astronomy-engine with the Lahiri ayanamsa, set at 24.227 degrees for 2026 to match the values Drik prints. Twelve sankrantis from September 2026 to August 2027 land within a minute of Drik's.",
            sources: ["panchangCheck"],
          },
        ],
      },
      {
        id: "bhishma",
        heading: "Bhishma and the turn north",
        body: [
          {
            kind: "p",
            text: "The Mahabharata gives the season its great story. Bhishma, lying on his bed of arrows, waits for the sun to turn north before he gives up his body.",
            sources: ["mbh166"],
          },
          {
            kind: "p",
            text: "When Yudhishthira comes to him, Bhishma says the sun has begun its northward course. He has lain there fifty-eight nights, he says, and the bright fortnight of Magha has come.",
            sources: ["mbh167"],
          },
          {
            kind: "p",
            text: "So the text places his death in the bright half of Magha, after the turn north, a little later than the sankranti itself.",
            sources: ["mbh167"],
          },
          {
            kind: "p",
            text: "The Gita names the six months of the sun's northern course, uttarayana, as the path of light for those who depart.",
            sources: ["gita824"],
          },
          {
            kind: "p",
            text: "The Anushasana Parva asks for lamps to be given in the northward months, and calls the southern course a dark time.",
            sources: ["mbh98"],
          },
        ],
      },
      {
        id: "til-gur",
        heading: "Sesame, jaggery and the Magha bath",
        body: [
          {
            kind: "p",
            text: "The Padma Purana's chapter on Magha holds the bath best when the sun is in Makara. The Padma Purana praises the gift of sesame with jaggery after the Magha bath, and calls sesame the foremost grain to give.",
            sources: ["padma125"],
            attribution: "Padma Purana",
          },
          {
            kind: "p",
            text: "The rules for the day's bath and gifts, and for its window, the punya kaal, sit in the digests on time, and their authorities differ on the window's length.",
            sources: ["record"],
          },
          {
            kind: "p",
            text: "Sesame and jaggery are the food of the day across India: tilgul in Maharashtra, chikki and undhiyu in Gujarat, khichdi on the Gangetic plain.",
            sources: ["fpjTilgul", "gujaratIkf", "theprintGorakhnath"],
          },
        ],
      },
      {
        id: "waters",
        heading: "At the six waters",
        body: [
          {
            kind: "p",
            text: "Prayagraj. Magh Mela 2027 opens on the Sangam sands on 15 January and runs to 6 March. In 2026 mela officials counted more than 85 lakh bathers at the Sangam by the evening of 14 January.",
            sources: ["incredibleMagh", "theprint85"],
          },
          {
            kind: "p",
            text: "Haridwar. Makar Sankranti opens the Haridwar Kumbh 2027 as the first of its ten bathing days, on the list Chief Minister Pushkar Singh Dhami announced with the thirteen akharas. The three amrit snans come later, on 6 March, 8 March and 14 April. At Har Ki Pauri, Shri Ganga Sabha keeps the ghat and the evening aarti.",
            sources: ["outlook", "telangana", "riversGanga"],
          },
          {
            kind: "p",
            text: "Nashik. The Nashik-Trimbakeshwar Simhastha opened with its flag on 31 October 2026, so this Sankranti at Ram Kund falls inside the Simhastha year. Its amrit snans come in August and September 2027.",
            sources: ["theprintSimhastha", "deccanHerald"],
          },
          {
            kind: "p",
            text: "In Maharashtra families exchange tilgul with the words \"tilgul ghya, god god bola\", and married women host haldi-kunku.",
            sources: ["fpjTilgul"],
          },
          {
            kind: "p",
            text: "Ujjain. At Ram Ghat on the Shipra the day is kept with a dip, arghya to the sun and gifts to the poor.",
            sources: ["fpjUjjain"],
          },
          {
            kind: "p",
            text: "Mathura. Amar Ujala reported Yamuna bathing at Mathura on Makar Sankranti 2026.",
            sources: ["amarUjala"],
          },
          {
            kind: "p",
            text: "Talakaveri. The Kaveri keeps its own great day in October, at Tula Sankramana.",
            sources: ["record"],
          },
        ],
      },
      {
        id: "names",
        heading: "One sun, many names",
        body: [
          {
            kind: "p",
            text: "The same crossing is kept across India under its own names.",
            sources: ["tnTourism", "assamTourism", "gujaratIkf"],
          },
          {
            kind: "list",
            items: [
              "Tamil Nadu: Thai Pongal, on the first day of the month of Thai, with Bhogi before it and Mattu Pongal for the cattle after.",
              "Assam: Magh Bihu, the feast, with Uruka the night before and the Meji bonfire at daybreak.",
              "Gujarat: Uttarayan and its kites. The International Kite Festival has flown in Ahmedabad since 1989, and lists 10 to 14 January 2027 on the Sabarmati Riverfront.",
              "Punjab: Maghi, with the Maghi Mela at Sri Muktsar Sahib for the Chali Mukte and a dip in the sarovar before dawn.",
              "West Bengal: the Gangasagar Mela on Sagar Island, where the Ganga meets the sea.",
              "Kerala: Makaravilakku at Sabarimala, with the Thiruvabharanam brought from Pandalam.",
              "Gorakhpur: a month-long Khichdi Mela opens at the Gorakhnath temple, with khichdi offered to Guru Gorakhnath.",
            ],
            sources: [
              "tnTourism",
              "assamTourism",
              "airBihu",
              "gujaratIkf",
              "incredibleMaghi",
              "millenniumPost",
              "incredibleGangasagar",
              "deccanSabarimala",
              "theprintGorakhnath",
            ],
          },
          {
            kind: "p",
            text: "Abroad, temple calendars keep Pongal and Sankranti, and the Ahmedabad kite festival draws flyers from many countries.",
            sources: ["ikfAbout"],
          },
        ],
      },
      {
        id: "river",
        heading: "The river that week",
        body: [
          {
            kind: "p",
            text: "Each water has a usual flow for every week of the year. The figures here come from the GloFAS flood model for 1997 to 2025: the middle of the week's range, with the low and the high it usually keeps. They describe a usual mid-January week, modelled. The morning's own figure appears on the live page.",
            sources: ["glofas"],
          },
          { kind: "data", slot: "flow" },
          {
            kind: "p",
            text: "On Friday morning, wherever you wake, sit with the Sangam for three minutes and make your sankalp in your own words.",
            sources: [],
            close: true,
          },
        ],
      },
    ],
  },

  hi: {
    title: "मकर संक्रांति 2027 कब है: 14 या 15 जनवरी, स्नान का समय",
    description:
      "सूर्य 14 जनवरी 2027 की रात 21:15 IST पर मकर में आएगा, सूर्यास्त के बाद, इसलिए स्नान शुक्रवार 15 जनवरी की सुबह। कई सूचियाँ 14 क्यों लिखती हैं, जानें।",
    dek: "मकर संक्रांति वह स्नान-पर्व है जिसकी तारीख़ सूर्य तय करता है, और 2027 में सबसे पहला सवाल यही है: 14 या 15? उत्तर है शुक्रवार, 15 जनवरी की सुबह। क्यों, यह नीचे है, साथ में कथा, छह घाट और आपके शहर का स्नान मुहूर्त।",
    sections: [
      {
        id: "when",
        heading: "मकर संक्रांति 2027 में कब है: 14 या 15 जनवरी?",
        question: true,
        body: [
          {
            kind: "p",
            text: "मकर संक्रांति 2027 शुक्रवार, 15 जनवरी को है। सूर्य गुरुवार, 14 जनवरी की रात 21:15 IST पर निरयण मकर राशि में प्रवेश करेगा।",
            sources: ["engine", "panchangCheck"],
          },
          {
            kind: "p",
            text: "यह संक्रमण सूर्यास्त के बाद होता है। पंचांगों का नियम है कि ऐसे में पुण्य काल और स्नान अगले सूर्योदय पर चले जाते हैं, इसलिए पर्व का दिन 15 तारीख़ की सुबह है। द्रिक पंचांग भी यही देता है: 15 जनवरी, संक्रमण 21:14 IST पर।",
            sources: ["panchangCheck", "drik2027"],
          },
          {
            kind: "p",
            text: "कुछ सूचियों में 14 जनवरी लिखा मिलता है। हरिद्वार कुंभ 2027 के लिए उत्तराखंड सरकार की सूची उनमें से एक है। फ़र्क़ इसलिए आता है कि संक्रमण सूर्यास्त के बाद पड़ता है: कुछ पंचांग उस क्षण की तारीख़ छापते हैं, कुछ अगले सूर्योदय की।",
            sources: ["outlook", "telangana", "drik2027"],
          },
          {
            kind: "p",
            text: "दोनों तारीख़ें चलन में हैं। 2026 में प्रयागराज के मेला प्रशासन ने 14 और 15, दोनों दिन स्नान करने वालों की गिनती की, और उन श्रद्धालुओं का अलग से ज़िक्र किया जो परंपरा से 14 जनवरी मानते हैं।",
            sources: ["theprint85"],
          },
          {
            kind: "p",
            text: "2028 में संक्रमण 15 जनवरी की सुबह 03:27 IST पर, सूर्योदय से पहले होगा, और उस वर्ष दोनों गणनाएँ 15 पर ही मिलेंगी।",
            sources: ["panchangCheck"],
          },
        ],
      },
      {
        id: "snan-time",
        heading: "मकर संक्रांति 2027 स्नान मुहूर्त: आपके शहर में",
        body: [
          {
            kind: "p",
            text: "स्नान 15 तारीख़ की सुबह ब्रह्म मुहूर्त में रखा जाता है। यह लगभग 48 मिनट की बेला है, जो सूर्योदय से 48 मिनट पहले पूरी होती है। नीचे की तालिका यह बेला और सूर्योदय तीन घाटों और विदेश के शहरों के लिए देती है, हर जगह के अपने सूर्योदय से गिनकर, और साथ में संक्रमण का क्षण वहाँ की घड़ी में।",
            sources: ["record", "engine"],
          },
          { kind: "data", slot: "windows" },
          {
            kind: "p",
            text: "अमेरिका और यूरोप में संक्रमण 14 तारीख़ को दिन में ही पड़ता है। तालिका उसे आपकी अपनी घड़ी में दिखाती है, उस 15 तारीख़ की सुबह के साथ जिसे भारत रखता है।",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "kaal",
        heading: "मकर संक्रांति का पुण्य काल क्या है?",
        question: true,
        body: [
          {
            kind: "p",
            text: "पुण्य काल संक्रांति के स्नान और दान की बेला का नाम है। इसके नियम काल-निर्णय के निबंध ग्रंथों में मिलते हैं, और आचार्य इस बेला की लंबाई अलग-अलग बताते हैं।",
            sources: ["record"],
          },
          {
            kind: "p",
            text: "द्रिक पंचांग का नियम है कि जब संक्रमण सूर्यास्त के बाद हो, तो पुण्य काल अगले सूर्योदय पर आता है। 2027 में इसी कारण स्नान 15 जनवरी की सुबह है।",
            sources: ["drik2027", "panchangCheck"],
          },
        ],
      },
      {
        id: "why",
        heading: "तारीख़ सूर्य से क्यों तय होती है",
        body: [
          {
            kind: "p",
            text: "मकर संक्रांति सूर्य का पर्व है। यह नक्षत्रों के सापेक्ष मकर राशि में सूर्य का प्रवेश है, इसलिए यह जनवरी के उन्हीं दिनों के आसपास टिकी रहती है, जबकि चंद्र तिथियों वाले पर्व हर साल खिसकते हैं।",
            sources: ["record", "drikInfo"],
          },
          {
            kind: "p",
            text: "शीत अयनांत दिसंबर में आता है, और मकर संक्रांति उससे अलग दिन है। यह अंतर अयन-चलन से है: सायन राशिचक्र लगभग 72 वर्ष में एक अंश खिसक जाता है।",
            sources: ["imsc", "wikiUttarayan"],
          },
          {
            kind: "p",
            text: "यह खिसकाव धीमा है। द्रिक पंचांग के अनुसार वर्ष 1600 में मकर संक्रांति 9 जनवरी को थी, और वर्ष 2600 में 23 जनवरी को होगी।",
            sources: ["drikInfo"],
          },
          {
            kind: "p",
            text: "हमारे संक्रमण-समय astronomy-engine और लाहिड़ी अयनांश से निकलते हैं, जो 2026 के लिए 24.227 अंश पर रखा गया है ताकि द्रिक के छापे मानों से मेल खाए। सितंबर 2026 से अगस्त 2027 की बारहों संक्रांतियाँ द्रिक से एक मिनट के भीतर आती हैं।",
            sources: ["panchangCheck"],
          },
        ],
      },
      {
        id: "bhishma",
        heading: "भीष्म और उत्तरायण",
        body: [
          {
            kind: "p",
            text: "महाभारत इस ऋतु को उसकी सबसे बड़ी कथा देता है। शरशय्या पर लेटे भीष्म देह छोड़ने से पहले सूर्य के उत्तर की ओर मुड़ने की प्रतीक्षा करते हैं।",
            sources: ["mbh166"],
          },
          {
            kind: "p",
            text: "जब युधिष्ठिर उनके पास लौटते हैं, तो भीष्म कहते हैं कि सूर्य उत्तरायण हो चुका है। वे बताते हैं कि उन्हें यहाँ लेटे अट्ठावन रातें हो गईं, और माघ का शुक्ल पक्ष आ गया है।",
            sources: ["mbh167"],
          },
          {
            kind: "p",
            text: "यानी ग्रंथ भीष्म के देहत्याग को माघ के शुक्ल पक्ष में, उत्तरायण के बाद रखता है, संक्रांति के ठीक दिन से कुछ आगे।",
            sources: ["mbh167"],
          },
          {
            kind: "p",
            text: "गीता उत्तरायण के छह महीनों को प्रयाण करने वालों के लिए प्रकाश का मार्ग कहती है।",
            sources: ["gita824"],
          },
          {
            kind: "p",
            text: "अनुशासन पर्व उत्तरायण के महीनों में दीपदान की बात करता है, और दक्षिणायन को अंधकार का समय कहता है।",
            sources: ["mbh98"],
          },
        ],
      },
      {
        id: "til-gur",
        heading: "तिल, गुड़ और माघ स्नान",
        body: [
          {
            kind: "p",
            text: "पद्म पुराण के माघ-माहात्म्य वाले अध्याय में कहा गया है कि सूर्य मकर में हो तब स्नान सबसे श्रेष्ठ है। पद्म पुराण माघ स्नान के बाद तिल और गुड़ के दान की प्रशंसा करता है, और दान के अन्नों में तिल को सबसे ऊपर रखता है।",
            sources: ["padma125"],
            attribution: "पद्म पुराण",
          },
          {
            kind: "p",
            text: "तिल और गुड़ इस दिन का भोजन हैं, पूरे देश में: महाराष्ट्र में तिलगुल, गुजरात में चिक्की और उंधियू, और गंगा के मैदानों में खिचड़ी।",
            sources: ["fpjTilgul", "gujaratIkf", "theprintGorakhnath"],
          },
          {
            kind: "p",
            text: "महाराष्ट्र में लोग तिलगुल बाँटते हुए कहते हैं, \"तिलगुल घ्या, गोड गोड बोला\", और सुहागिनें हल्दी-कुमकुम का आयोजन करती हैं।",
            sources: ["fpjTilgul"],
          },
        ],
      },
      {
        id: "waters",
        heading: "छह घाटों पर मकर संक्रांति",
        body: [
          {
            kind: "p",
            text: "प्रयागराज। माघ मेला 2027 संगम की रेती पर 15 जनवरी को शुरू होकर 6 मार्च तक चलेगा। 2026 में मेला अधिकारियों के अनुसार 14 जनवरी की शाम तक 85 लाख से अधिक लोग संगम में स्नान कर चुके थे।",
            sources: ["incredibleMagh", "theprint85"],
          },
          {
            kind: "p",
            text: "हरिद्वार। मकर संक्रांति हरिद्वार कुंभ 2027 के दस स्नान-पर्वों में पहला है। यह सूची मुख्यमंत्री पुष्कर सिंह धामी ने तेरह अखाड़ों के साथ बैठक के बाद घोषित की। तीनों अमृत स्नान बाद में हैं: 6 मार्च, 8 मार्च और 14 अप्रैल। हर की पौड़ी की देखरेख और संध्या आरती श्री गंगा सभा करती है।",
            sources: ["outlook", "telangana", "riversGanga"],
          },
          {
            kind: "p",
            text: "नासिक। नासिक-त्र्यंबकेश्वर सिंहस्थ का ध्वजारोहण 31 अक्टूबर 2026 को हुआ, इसलिए राम कुंड पर यह संक्रांति सिंहस्थ वर्ष के भीतर पड़ती है। इसके अमृत स्नान अगस्त और सितंबर 2027 में हैं।",
            sources: ["theprintSimhastha", "deccanHerald"],
          },
          {
            kind: "p",
            text: "उज्जैन। शिप्रा के राम घाट पर यह दिन डुबकी, सूर्य को अर्घ्य और ज़रूरतमंदों को दान के साथ मनाया जाता है।",
            sources: ["fpjUjjain"],
          },
          {
            kind: "p",
            text: "मथुरा। अमर उजाला ने मकर संक्रांति 2026 पर मथुरा में यमुना स्नान की ख़बर छापी थी।",
            sources: ["amarUjala"],
          },
          {
            kind: "p",
            text: "तलकावेरी। कावेरी का अपना बड़ा दिन अक्टूबर में, तुला संक्रमण पर आता है।",
            sources: ["record"],
          },
        ],
      },
      {
        id: "names",
        heading: "एक सूर्य, कई नाम",
        body: [
          {
            kind: "p",
            text: "सूर्य का यही संक्रमण देश के हर हिस्से में अपने नाम से मनाया जाता है।",
            sources: ["tnTourism", "assamTourism", "gujaratIkf"],
          },
          {
            kind: "list",
            items: [
              "तमिलनाडु: थाई पोंगल, थाई मास के पहले दिन; उससे पहले भोगी, और बाद में मवेशियों के लिए मट्टू पोंगल।",
              "असम: माघ बिहू, भोज का पर्व; पिछली रात उरुका, और भोर में मेजी की आग।",
              "गुजरात: उत्तरायण और पतंगें। अहमदाबाद का अंतरराष्ट्रीय पतंग महोत्सव 1989 से हो रहा है, और 2027 में 10 से 14 जनवरी तक साबरमती रिवरफ़्रंट पर है।",
              "पंजाब: माघी, श्री मुक्तसर साहिब में चाली मुक्ते की याद में माघी मेला, और भोर से पहले सरोवर में डुबकी।",
              "पश्चिम बंगाल: सागर द्वीप पर गंगासागर मेला, जहाँ गंगा समुद्र से मिलती है।",
              "केरल: सबरीमला में मकरविलक्कु, और पंडालम से लाए जाने वाले तिरुवाभरणम।",
              "गोरखपुर: गोरखनाथ मंदिर में महीने भर का खिचड़ी मेला, जहाँ गुरु गोरखनाथ को खिचड़ी चढ़ाई जाती है।",
            ],
            sources: [
              "tnTourism",
              "assamTourism",
              "airBihu",
              "gujaratIkf",
              "incredibleMaghi",
              "millenniumPost",
              "incredibleGangasagar",
              "deccanSabarimala",
              "theprintGorakhnath",
            ],
          },
          {
            kind: "p",
            text: "विदेश के मंदिरों के पंचांग में भी पोंगल और संक्रांति रहते हैं, और अहमदाबाद का पतंग महोत्सव कई देशों से पतंगबाज़ों को बुलाता है।",
            sources: ["ikfAbout"],
          },
        ],
      },
      {
        id: "river",
        heading: "उस हफ़्ते नदी का बहाव",
        body: [
          {
            kind: "p",
            text: "हर जल का साल के हर हफ़्ते के लिए एक सामान्य बहाव होता है। नीचे के आँकड़े 1997 से 2025 तक के GloFAS बाढ़ मॉडल से हैं: उस हफ़्ते का मध्य मान, और वह निचला और ऊँचा बहाव जिसके बीच नदी आम तौर पर रहती है। यह जनवरी के बीच के एक सामान्य हफ़्ते का मॉडल से बना चित्र है। उस सुबह का अपना आँकड़ा लाइव पृष्ठ पर आता है।",
            sources: ["glofas"],
          },
          { kind: "data", slot: "flow" },
          {
            kind: "p",
            text: "शुक्रवार की सुबह, आप जहाँ भी हों, संगम के साथ तीन मिनट बैठें और अपना संकल्प अपने शब्दों में लें।",
            sources: [],
            close: true,
          },
        ],
      },
    ],
  },

  sources: {
    engine: {
      label: "Snanify sky engine",
      detail: "src/lib/occasions.ts and src/lib/city-day.ts: astronomy-engine at each place's coordinates, Lahiri ayanamsa",
    },
    panchangCheck: {
      label: "Snanify panchang check against Drik Panchang",
      detail: "docs/panchang-check.md: Makar Sankranti 2027 and 2028, the ayanamsa refit, twelve sankrantis",
    },
    record: {
      label: "Snanify occasion record, Makar Sankranti 2027",
      detail: "src/content/data/muhurat.json: the rule, the textual basis, the ghat notes and the Brahma muhurat window",
    },
    riversGanga: {
      label: "Snanify river record, Ganga at Har Ki Pauri",
      detail: "src/content/rivers.ts (ganga-haridwar)",
    },
    drik2027: {
      label: "Drik Panchang, Makar Sankranti 2027",
      url: "https://www.drikpanchang.com/sankranti/makar-sankranti-date-time.html?year=2027",
    },
    drikInfo: {
      label: "Drik Panchang, Makar Sankranti",
      url: "https://www.drikpanchang.com/sankranti/info/makar-sankranti.html",
    },
    imsc: {
      label: "IMSc, \"Seasons in the Sun\"",
      url: "https://www.imsc.res.in/~indu/JM/2024/MarApr/Kamal/cals.txt",
    },
    wikiUttarayan: {
      label: "Wikipedia, Uttarayan",
    },
    mbh166: {
      label: "Mahabharata, Anushasana Parva, Section CLXVI",
      detail: "K. M. Ganguli translation",
      url: "https://www.gutenberg.org/ebooks/15477",
    },
    mbh167: {
      label: "Mahabharata, Anushasana Parva, Section CLXVII",
      detail: "K. M. Ganguli translation",
      url: "https://www.gutenberg.org/ebooks/15477",
    },
    mbh98: {
      label: "Mahabharata, Anushasana Parva, Section XCVIII",
      detail: "K. M. Ganguli translation",
      url: "https://www.gutenberg.org/ebooks/15477",
    },
    gita824: {
      label: "Bhagavad Gita 8.24",
      detail: "Mahabharata, Bhishma Parva",
    },
    padma125: {
      label: "Padma Purana, Uttara Khanda, ch. 125",
      detail: "\"The Importance of Magha as told by Bhrigu\"",
      url: "https://www.wisdomlib.org/hinduism/book/the-padma-purana/d/doc365704.html",
    },
    outlook: {
      label: "Outlook India, 28 November 2025",
      detail: "Haridwar Kumbh 2027: CM Dhami meets saints, announces key bathing dates",
      url: "https://www.outlookindia.com/announcements/haridwar-kumbh-2027-cm-dhami-meets-saints-announces-key-bathing-dates",
    },
    telangana: {
      label: "Telangana Today (PTI), 15 April 2026",
      detail: "Ardh Kumbh 2027 in Haridwar to feature 10 bathing festivals",
      url: "https://telanganatoday.com/ardh-kumbh-2027-in-haridwar-to-feature-10-bathing-festivals",
    },
    theprint85: {
      label: "ThePrint (PTI), 14 January 2026",
      detail: "Magh Mela: over 85 lakh devotees at the Sangam",
      url: "https://theprint.in/india/magh-mela-over-85-lakh-devotees-take-dip-in-sangam/2827298",
    },
    incredibleMagh: {
      label: "Incredible India, Magh Mela 2027",
      url: "https://www.incredibleindia.gov.in/en/festivals-and-events/uttar-pradesh/magh-mela-2027",
    },
    theprintSimhastha: {
      label: "ThePrint (PTI), Simhastha Kumbh Mela in Nashik-Trimbakeshwar",
      url: "https://theprint.in/india/simhastha-kumbh-mela-to-begin-in-nashik-trimbakeshwar-on-oct-31-next-year/2643959",
    },
    deccanHerald: {
      label: "Deccan Herald, CM Fadnavis announces the Simhastha schedule",
      url: "https://www.deccanherald.com/india/maharashtra/cm-fadnavis-announces-schedule-of-simhastha-kumbh-mela-3567647",
    },
    fpjTilgul: {
      label: "Free Press Journal, the significance of til-gud",
      url: "https://www.freepressjournal.in/lifestyle/makar-sankranti-2026-what-is-the-significance-of-til-gud-during-the-sun-festival",
    },
    fpjUjjain: {
      label: "Free Press Journal, Makar Sankranti in Ujjain",
      url: "https://www.freepressjournal.in/ujjain/madhya-pradesh-surya-arghya-holy-dip-donations-mark-makar-sankranti-celebrations-in-ujjain",
    },
    amarUjala: {
      label: "Amar Ujala, Mathura, 15 January 2026",
      detail: "headline only indexed; the ghat is unnamed in what was readable",
      url: "https://www.amarujala.com/uttar-pradesh/mathura/makar-sankranti-earned-merit-by-bathing-in-the-yamuna-river-mathura-news-c-369-1-mt11002-141190-2026-01-15",
    },
    tnTourism: {
      label: "Tamil Nadu Tourism, Pongal",
      url: "https://www.tamilnadutourism.tn.gov.in/events/pongal-festival",
    },
    assamTourism: {
      label: "Assam Tourism, Bihu",
      url: "https://assamtourism.gov.in/bihu-festival.php",
    },
    airBihu: {
      label: "All India Radio, Assam celebrates Magh Bihu",
      url: "https://newsonair.gov.in/assam-celebrates-magh-bihu",
    },
    gujaratIkf: {
      label: "Gujarat Tourism, International Kite Festival",
      url: "https://gujarattourism.com/fair-and-festival/international-kite-festival.html",
    },
    ikfAbout: {
      label: "Gujarat Tourism, International Kite Festival, about",
      url: "https://ikf.gujarattourism.com/about.html",
    },
    incredibleMaghi: {
      label: "Incredible India, Maghi Mela, Sri Muktsar Sahib",
      url: "https://www.incredibleindia.gov.in/en/festivals-and-events/punjab/maghi-mela-sri-muktsar-sahib",
    },
    millenniumPost: {
      label: "Millennium Post, Gangasagar Mela 2026",
      url: "https://www.millenniumpost.in/bengal/gangasagar-mela-2026-sets-new-record-with-about-13-cr-pilgrims-644256",
    },
    incredibleGangasagar: {
      label: "Incredible India, Gangasagar Mela",
      url: "https://www.incredibleindia.gov.in/en/festivals-and-events/west-bengal/gangasagar-mela",
    },
    deccanSabarimala: {
      label: "Deccan Chronicle, Sabarimala all set for Makaravilakku",
      url: "https://www.deccanchronicle.com/news/sabarimala-all-set-for-makaravilakku-thiruvabharam-to-reach-by-evening-1930410",
    },
    theprintGorakhnath: {
      label: "ThePrint (PTI), khichdi at the Gorakhnath temple on Makar Sankranti",
      url: "https://theprint.in/india/adityanath-offers-khichdi-at-gorakhnath-temple-on-makar-sankranti/2827710",
    },
    glofas: {
      label: "Copernicus Emergency Management Service, GloFAS, through the Open-Meteo Flood API",
      detail: "modelled daily river discharge, 1997 to 2025; the week's 10th, 50th and 90th percentile; CC BY 4.0",
      url: "https://open-meteo.com/en/docs/flood-api",
    },
  },
};
