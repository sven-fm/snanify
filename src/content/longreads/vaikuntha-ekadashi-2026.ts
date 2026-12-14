import type { LongRead } from "./types";

/* ---------------------------------------------------------------------------
   Vaikuntha Ekadashi 2026, Sunday 20 December. Written from
   docs/research/occasions/vaikuntha-ekadashi-2026.md and nothing else; the
   date from src/lib/occasions.ts and docs/panchang-check.md. The do-not-use
   list there holds: no outcome of passing the door, the Vaikhanasa story told
   as the story, the Gita's day as tradition, the Mura story left to Utpanna
   Ekadashi, TTD's belief attributed to TTD, TTD's 2026 window left out, and
   no Talakaveri custom claimed for the day.
   --------------------------------------------------------------------------- */

export const vaikunthaEkadashi2026: LongRead = {
  slug: "vaikuntha-ekadashi-2026",
  published: "2026-12-14",
  modified: "2026-12-14",

  en: {
    title: "Vaikuntha Ekadashi 2026: Date, Snan Time, Mokshada Katha",
    description:
      "Sunday 20 December 2026. Mokshada Ekadashi and Gita Jayanti in the north, the Vaikuntha door at dawn in the south. Snan time for your city.",
    dek: "Sunday 20 December 2026 is one morning with three names. The north keeps Mokshada Ekadashi and Gita Jayanti. The temples of the south open Vishnu's northern door at dawn. Here are the date, the story, the waters and the hour in your own city.",
    sections: [
      {
        id: "when",
        heading: "When is Vaikuntha Ekadashi 2026?",
        question: true,
        body: [
          {
            kind: "p",
            text: "Vaikuntha Ekadashi 2026 falls on Sunday 20 December. It is the ekadashi of the bright half of Margashirsha, the eleventh day after the new moon.",
            sources: ["engine", "record"],
          },
          {
            kind: "p",
            text: "Our engine fixes the day by one rule: the ekadashi tithi must be running at sunrise at the ghat. Drik Panchang names the same Sunday, as Mokshada Ekadashi. Across twenty-five ekadashis from September 2026 to September 2027, our day and Drik's matched on twenty-four.",
            sources: ["panchangCheck"],
          },
          {
            kind: "p",
            text: "Sometimes an ekadashi touches two sunrises. The almanacs then print two days, one for Smarta households and one for Vaishnava ones. This page keeps the day on which the tithi holds at sunrise, and in December 2026 that day is the 20th.",
            sources: ["panchangCheck", "record"],
          },
          {
            kind: "p",
            text: "The fast is broken on the next morning, the dvadashi. At Tirumala that next morning has its own bath, told further down.",
            sources: ["ttdNews"],
          },
        ],
      },
      {
        id: "snan-time",
        heading: "Snan time in your city",
        body: [
          {
            kind: "p",
            text: "The bath is kept in Brahma muhurat: a window of about 48 minutes that closes 48 minutes before sunrise, stretched or shortened with the length of the night. The table gives it at the ghats and in cities where many families keep the day, each worked out from that place's own sunrise.",
            sources: ["record", "engine"],
          },
          { kind: "data", slot: "windows" },
          {
            kind: "p",
            text: "Beside each place stands the tithi at its sunrise. Where the ekadashi has already ended before a city's sunrise, the ekadashi morning there is the day before, and the table names that day.",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "same-day",
        heading: "Is Vaikuntha Ekadashi the same as Mokshada Ekadashi?",
        question: true,
        body: [
          {
            kind: "p",
            text: "In 2026, yes: one Sunday carries both names. In the north the day is Mokshada Ekadashi, and its story is told by Krishna to Yudhishthira. In the south it is Vaikuntha Ekadashi, and Srirangam opens its door that same morning.",
            sources: ["wikiMokshada", "liveChennai", "panchangCheck"],
          },
          {
            kind: "p",
            text: "The same day is kept as Gita Jayanti, the day the Gita is held to have been spoken at Kurukshetra. That date is the gift of tradition. The Mahabharata places the Gita on the field of battle, and the tradition gives it this ekadashi.",
            sources: ["record", "wikiMokshada"],
          },
          {
            kind: "p",
            text: "Krishna gives the month its standing in the Gita itself. \"Of months I am Margashirsha,\" he says.",
            sources: ["gita1035"],
          },
        ],
      },
      {
        id: "katha",
        heading: "The story of Mokshada Ekadashi",
        body: [
          {
            kind: "p",
            text: "The day's story belongs to the Brahmanda Purana and the Padma Purana. Krishna tells it to Yudhishthira.",
            sources: ["wikiMokshada"],
          },
          {
            kind: "p",
            text: "King Vaikhanasa rules the city of Champaka. He sees his father suffering after death, and he goes to the sage Parvata for counsel. Parvata tells him to keep this ekadashi, the one in the bright half of Margashirsha, and to give its merit to his father.",
            sources: ["wikiMokshada", "iskconBangalore"],
          },
        ],
      },
      {
        id: "srirangam",
        heading: "Srirangam: the door on the Kaveri",
        body: [
          {
            kind: "p",
            text: "In the south the morning belongs to the door. Vishnu temples open their northern gate, the Paramapada Vasal or Vaikuntha Dwaram, at dawn.",
            sources: ["record", "incredibleVaikunta"],
          },
          {
            kind: "p",
            text: "Srirangam's Ranganathaswamy temple stands on an island between the Kaveri and the Kollidam, at Tiruchirappalli. Vaikunta Ekadasi and the Brahmotsavam bring it the largest crowds of its year.",
            sources: ["wikiSrirangamIsland", "incredibleSrirangam", "wikiSrirangam"],
          },
          {
            kind: "p",
            text: "The 2026 festival opened on 9 December with Thirunedunthandakam. Pagal Pathu, ten days, began on 10 December, and Mohini Alankaram fell on 19 December.",
            sources: ["liveChennai"],
          },
          {
            kind: "p",
            text: "On Sunday 20 December the temple's published schedule opens the Paramapada Vasal at 5:15 am. That morning begins Ra Pathu, and the festival closes with Nammalvar Moksham on 30 December.",
            sources: ["liveChennai"],
          },
          {
            kind: "p",
            text: "The water that rounds the temple island rises at Talakaveri in Kodagu, one of the six waters on this site.",
            sources: ["riversKaveri", "wikiSrirangamIsland"],
          },
        ],
      },
      {
        id: "tirumala",
        heading: "Tirumala: the bath on Vaikunta Dvadashi",
        body: [
          {
            kind: "p",
            text: "At Tirumala the great bath comes on the day after, Vaikunta Dvadashi. TTD bathes the Sudarshana Chakra in the Swami Pushkarini tank, the rite called Chakrasnanam, and names the day Swami Pushkarini Teertha Mukkoti.",
            sources: ["ttdNews", "hansIndia2015"],
          },
          {
            kind: "p",
            text: "Devotees bathe in the Pushkarini that morning. As TTD and the press report it, they hold that the tirthas gather in the tank that morning.",
            sources: ["ttdNews", "hansIndia2015"],
          },
          {
            kind: "p",
            text: "The Chakrasnanam comes four times a year: at the Brahmotsavams, on Rathasaptami, on Ananta Padmanabha Vratam and on Vaikunta Dvadashi.",
            sources: ["hansIndiaChakra"],
          },
          {
            kind: "p",
            text: "Last season TTD kept the Vaikuntha Dwara Darshan open for ten days, from 30 December 2025 to 8 January 2026.",
            sources: ["hindutoneTtd", "deccanTtd"],
          },
        ],
      },
      {
        id: "north",
        heading: "Haridwar, Prayagraj and Kurukshetra",
        body: [
          {
            kind: "p",
            text: "In the north the bath comes first and the fast follows. At Har Ki Pauri and at the Sangam the morning bath is kept as on any great tithi.",
            sources: ["record"],
          },
          {
            kind: "p",
            text: "Kurukshetra keeps the Gita's day at scale. The International Gita Mahotsav 2026 runs from 5 to 25 December around Brahma Sarovar, with programmes at Jyotisar, held to be the place where the Gita was spoken.",
            sources: ["airMahotsav", "gktoday"],
          },
          {
            kind: "p",
            text: "Its main events run from 14 to 20 December, so they close on the ekadashi itself.",
            sources: ["gktoday"],
          },
        ],
      },
      {
        id: "abroad",
        heading: "Kept abroad",
        body: [
          {
            kind: "p",
            text: "In Singapore the Sri Srinivasa Perumal Temple opens its Sorga Vasal at dawn on Vaikunta Ekadasi. In past years the morning has carried a milk-pot offering and a procession of the silver chariot.",
            sources: ["smtSingapore", "hebSingapore"],
          },
          {
            kind: "p",
            text: "ISKCON temples across the world keep the day as Mokshada Ekadashi.",
            sources: ["iskconBangalore", "iskconDwarka"],
          },
          {
            kind: "p",
            text: "From New York to Sydney the morning arrives at a different hour. The table above gives Brahma muhurat on your own clock, worked out at your own sunrise.",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "at-home",
        heading: "How families keep it at home",
        body: [
          {
            kind: "p",
            text: "The household form of the day is simple, and it travels well.",
            sources: ["record"],
          },
          {
            kind: "list",
            items: [
              "A bath before sunrise.",
              "The fast through the day.",
              "The Vishnu Sahasranama or the Gita, read aloud.",
              "The fast broken the next morning, on dvadashi.",
            ],
            sources: ["record", "wikiMokshada", "ttdNews"],
          },
          {
            kind: "p",
            text: "Many families read the Gita on Gita Jayanti.",
            sources: ["record"],
          },
        ],
      },
      {
        id: "river",
        heading: "The river that week",
        body: [
          {
            kind: "p",
            text: "Each water has a usual flow for every week of the year. The figures here come from the GloFAS flood model for 1997 to 2025: the middle of the week's range, with the low and the high it usually keeps. They describe a usual December week, modelled. The morning's own figure appears on the live page.",
            sources: ["glofas"],
          },
          { kind: "data", slot: "flow" },
          {
            kind: "p",
            text: "On Sunday, before the light, sit with the Ganga at Haridwar for three minutes and make your sankalp in your own words.",
            sources: [],
            close: true,
          },
        ],
      },
    ],
  },

  hi: {
    title: "मोक्षदा एकादशी 2026 कब है: वैकुंठ एकादशी 20 दिसंबर",
    description:
      "रविवार, 20 दिसंबर 2026। उत्तर में मोक्षदा एकादशी और गीता जयंती, दक्षिण में वैकुंठ एकादशी। व्रत कथा, श्रीरंगम का द्वार और आपके शहर में स्नान का समय।",
    dek: "रविवार 20 दिसंबर 2026 की सुबह एक है, और उसके नाम तीन। उत्तर भारत इसे मोक्षदा एकादशी और गीता जयंती के रूप में रखता है, और दक्षिण के विष्णु मंदिर इसी भोर अपना उत्तर द्वार खोलते हैं। तारीख़, कथा, घाट और आपके अपने शहर का समय, सब एक जगह।",
    sections: [
      {
        id: "when",
        heading: "मोक्षदा एकादशी 2026 कब है?",
        question: true,
        body: [
          {
            kind: "p",
            text: "मोक्षदा एकादशी, जिसे दक्षिण में वैकुंठ एकादशी कहा जाता है, इस वर्ष रविवार, 20 दिसंबर 2026 को है। यह मार्गशीर्ष शुक्ल पक्ष की एकादशी है, अमावस्या के बाद का ग्यारहवाँ दिन।",
            sources: ["engine", "record"],
          },
          {
            kind: "p",
            text: "हमारा पंचांग दिन एक ही नियम से तय करता है: घाट पर सूर्योदय के समय एकादशी तिथि चल रही हो। द्रिक पंचांग भी यही रविवार देता है। सितंबर 2026 से सितंबर 2027 तक की पच्चीस एकादशियों में चौबीस पर हमारा दिन और द्रिक का दिन एक निकला।",
            sources: ["panchangCheck"],
          },
          {
            kind: "p",
            text: "कभी-कभी एकादशी दो सूर्योदयों को छू लेती है। तब पंचांग दो दिन छापते हैं, एक स्मार्त परिवारों के लिए और एक वैष्णव परिवारों के लिए। यह पृष्ठ वह दिन रखता है जिसके सूर्योदय पर तिथि हो, और दिसंबर 2026 में वह दिन 20 तारीख़ है।",
            sources: ["panchangCheck", "record"],
          },
          {
            kind: "p",
            text: "व्रत का पारण अगली सुबह, द्वादशी को होता है। तिरुमला में उसी द्वादशी की सुबह का अपना स्नान है, जिसकी बात आगे है।",
            sources: ["ttdNews"],
          },
        ],
      },
      {
        id: "snan-time",
        heading: "स्नान का समय: आपके शहर में ब्रह्म मुहूर्त",
        body: [
          {
            kind: "p",
            text: "स्नान ब्रह्म मुहूर्त में रखा जाता है। यह लगभग 48 मिनट की बेला है, जो सूर्योदय से 48 मिनट पहले पूरी होती है और रात की लंबाई के साथ थोड़ी घटती-बढ़ती है। नीचे की तालिका यह बेला घाटों के लिए और उन शहरों के लिए देती है जहाँ बहुत से परिवार यह दिन रखते हैं, हर जगह के अपने सूर्योदय से गिनकर।",
            sources: ["record", "engine"],
          },
          { kind: "data", slot: "windows" },
          {
            kind: "p",
            text: "हर जगह के साथ उसके सूर्योदय की तिथि भी लिखी है। जिस शहर में सूर्योदय से पहले ही एकादशी पूरी हो चुकी हो, वहाँ एकादशी की सुबह एक दिन पहले पड़ती है, और तालिका वही दिन बताती है।",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "katha",
        heading: "मोक्षदा एकादशी व्रत कथा",
        body: [
          {
            kind: "p",
            text: "इस दिन की कथा ब्रह्मांड पुराण और पद्म पुराण से आती है। इसे श्रीकृष्ण युधिष्ठिर को सुनाते हैं।",
            sources: ["wikiMokshada"],
          },
          {
            kind: "p",
            text: "चंपक नगर के राजा वैखानस अपने दिवंगत पिता को कष्ट में देखते हैं। वे राह पूछने पर्वत मुनि के पास जाते हैं। मुनि उनसे कहते हैं कि मार्गशीर्ष शुक्ल पक्ष की यही एकादशी रखें और उसका पुण्य अपने पिता को अर्पित करें।",
            sources: ["wikiMokshada", "iskconBangalore"],
          },
          {
            kind: "p",
            text: "मार्गशीर्ष मास का मान गीता में स्वयं श्रीकृष्ण बताते हैं: \"मासानां मार्गशीर्षोऽहम्\", यानी महीनों में मैं मार्गशीर्ष हूँ।",
            sources: ["gita1035"],
          },
        ],
      },
      {
        id: "gita-jayanti",
        heading: "गीता जयंती 2026 और कुरुक्षेत्र",
        body: [
          {
            kind: "p",
            text: "यही दिन गीता जयंती भी है, वह दिन जब परंपरा के अनुसार कुरुक्षेत्र में गीता कही गई। महाभारत गीता को युद्धभूमि पर कहा गया बताता है, और परंपरा उसके कहे जाने का दिन यही एकादशी मानती है।",
            sources: ["record", "wikiMokshada"],
          },
          {
            kind: "p",
            text: "कुरुक्षेत्र इस दिन को बड़े रूप में मनाता है। अंतरराष्ट्रीय गीता महोत्सव 2026 पाँच से पच्चीस दिसंबर तक ब्रह्म सरोवर पर चल रहा है, और ज्योतिसर में भी कार्यक्रम हैं, जिसे गीता के उपदेश का स्थान माना जाता है।",
            sources: ["airMahotsav", "gktoday"],
          },
          {
            kind: "p",
            text: "महोत्सव के मुख्य आयोजन 14 से 20 दिसंबर तक हैं, यानी वे एकादशी के दिन ही पूरे होते हैं।",
            sources: ["gktoday"],
          },
          {
            kind: "p",
            text: "बहुत से परिवार गीता जयंती पर गीता का पाठ करते हैं।",
            sources: ["record"],
          },
        ],
      },
      {
        id: "south",
        heading: "दक्षिण में वैकुंठ एकादशी: श्रीरंगम और कावेरी",
        body: [
          {
            kind: "p",
            text: "दक्षिण में यह सुबह द्वार की सुबह है। विष्णु मंदिरों का उत्तर द्वार, जिसे परमपद वासल या वैकुंठ द्वारम कहते हैं, इसी भोर खुलता है।",
            sources: ["record", "incredibleVaikunta"],
          },
          {
            kind: "p",
            text: "श्रीरंगम का रंगनाथस्वामी मंदिर तिरुचिरापल्ली में कावेरी और कोल्लिडम के बीच बने द्वीप पर है। वैकुंठ एकादशी और ब्रह्मोत्सव यहाँ साल की सबसे बड़ी भीड़ लाते हैं।",
            sources: ["wikiSrirangamIsland", "incredibleSrirangam", "wikiSrirangam"],
          },
          {
            kind: "p",
            text: "2026 का उत्सव 9 दिसंबर को तिरुनेडुंदांडकम से शुरू हुआ। पगल पत्तु के दस दिन 10 दिसंबर से चले, और 19 दिसंबर को मोहिनी अलंकारम हुआ।",
            sources: ["liveChennai"],
          },
          {
            kind: "p",
            text: "मंदिर की प्रकाशित सूची के अनुसार रविवार 20 दिसंबर की सुबह 5:15 बजे परमपद वासल खुलेगा, और उसी सुबह से रा पत्तु शुरू होगा। उत्सव 30 दिसंबर को नम्माळ्वार मोक्षम के साथ पूरा होगा।",
            sources: ["liveChennai"],
          },
          {
            kind: "p",
            text: "मंदिर के द्वीप को घेरने वाला पानी कोडगु में तलकावेरी से निकलता है, जो इस साइट के छह जलों में से एक है।",
            sources: ["riversKaveri", "wikiSrirangamIsland"],
          },
        ],
      },
      {
        id: "tirumala",
        heading: "तिरुमला: वैकुंठ द्वादशी का चक्रस्नान",
        body: [
          {
            kind: "p",
            text: "तिरुमला में बड़ा स्नान अगले दिन, वैकुंठ द्वादशी को होता है। तिरुमला तिरुपति देवस्थानम (TTD) स्वामी पुष्करिणी सरोवर में सुदर्शन चक्र को स्नान कराता है। इस अनुष्ठान को चक्रस्नानम कहते हैं, और TTD इस दिन को स्वामी पुष्करिणी तीर्थ मुक्कोटि कहता है।",
            sources: ["ttdNews", "hansIndia2015"],
          },
          {
            kind: "p",
            text: "श्रद्धालु उस सुबह पुष्करिणी में स्नान करते हैं। TTD और समाचार-पत्रों के अनुसार उनकी मान्यता है कि उस सुबह सारे तीर्थ इस सरोवर में आ मिलते हैं।",
            sources: ["ttdNews", "hansIndia2015"],
          },
          {
            kind: "p",
            text: "चक्रस्नानम साल में चार बार होता है: ब्रह्मोत्सव पर, रथसप्तमी पर, अनंत पद्मनाभ व्रत पर और वैकुंठ द्वादशी पर।",
            sources: ["hansIndiaChakra"],
          },
          {
            kind: "p",
            text: "पिछले वर्ष TTD ने दस दिन तक वैकुंठ द्वार दर्शन रखा था, 30 दिसंबर 2025 से 8 जनवरी 2026 तक।",
            sources: ["hindutoneTtd", "deccanTtd"],
          },
        ],
      },
      {
        id: "north",
        heading: "हरिद्वार और प्रयागराज में",
        body: [
          {
            kind: "p",
            text: "उत्तर में पहले स्नान होता है, फिर व्रत। हर की पौड़ी पर और संगम पर इस सुबह का स्नान हर बड़ी तिथि की तरह रखा जाता है।",
            sources: ["record"],
          },
        ],
      },
      {
        id: "at-home",
        heading: "घर में मोक्षदा एकादशी कैसे रखें",
        body: [
          {
            kind: "p",
            text: "घर में इस दिन का रूप सीधा है, और यह कहीं भी निभ जाता है।",
            sources: ["record"],
          },
          {
            kind: "list",
            items: [
              "सूर्योदय से पहले स्नान।",
              "दिन भर व्रत।",
              "विष्णु सहस्रनाम या गीता का सस्वर पाठ।",
              "अगली सुबह, द्वादशी को, व्रत का पारण।",
            ],
            sources: ["record", "wikiMokshada", "ttdNews"],
          },
        ],
      },
      {
        id: "abroad",
        heading: "विदेश में वैकुंठ एकादशी",
        body: [
          {
            kind: "p",
            text: "सिंगापुर में श्री श्रीनिवास पेरुमाल मंदिर वैकुंठ एकादशी की भोर अपना सोर्ग वासल खोलता है। पिछले वर्षों में इस सुबह दूध के कलशों का अर्पण हुआ है और चाँदी के रथ की शोभायात्रा निकली है।",
            sources: ["smtSingapore", "hebSingapore"],
          },
          {
            kind: "p",
            text: "दुनिया भर के इस्कॉन मंदिर इस दिन को मोक्षदा एकादशी के रूप में रखते हैं।",
            sources: ["iskconBangalore", "iskconDwarka"],
          },
          {
            kind: "p",
            text: "न्यूयॉर्क से सिडनी तक यह सुबह अलग-अलग घड़ी पर आती है। ऊपर की तालिका में अपने शहर का ब्रह्म मुहूर्त देखें, आपके अपने सूर्योदय से गिना हुआ।",
            sources: ["engine"],
          },
        ],
      },
      {
        id: "river",
        heading: "उस हफ़्ते नदी का बहाव",
        body: [
          {
            kind: "p",
            text: "हर जल का साल के हर हफ़्ते के लिए एक सामान्य बहाव होता है। नीचे के आँकड़े 1997 से 2025 तक के GloFAS बाढ़ मॉडल से हैं: उस हफ़्ते का मध्य मान, और वह निचला और ऊँचा बहाव जिसके बीच नदी आम तौर पर रहती है। यह दिसंबर के एक सामान्य हफ़्ते का मॉडल से बना चित्र है। उस सुबह का अपना आँकड़ा लाइव पृष्ठ पर आता है।",
            sources: ["glofas"],
          },
          { kind: "data", slot: "flow" },
          {
            kind: "p",
            text: "रविवार की भोर, उजाले से पहले, हरिद्वार में गंगा के साथ तीन मिनट बैठें और अपना संकल्प अपने शब्दों में लें।",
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
      detail: "docs/panchang-check.md: Mokshada Ekadashi 20 December 2026, a match; ekadashis September 2026 to September 2027",
    },
    record: {
      label: "Snanify occasion record, Vaikuntha Ekadashi 2026",
      detail: "src/content/data/muhurat.json: about, the ghat notes and the Brahma muhurat window",
    },
    riversKaveri: {
      label: "Snanify river record, Kaveri at Talakaveri",
      detail: "src/content/rivers.ts (kaveri-talakaveri) and its ghat note",
    },
    wikiMokshada: {
      label: "Wikipedia, Mokshada Ekadashi",
      detail: "citing the Brahmanda Purana and the Padma Purana; chapters unverified",
      url: "https://en.wikipedia.org/wiki/Mokshada_Ekadashi",
    },
    iskconBangalore: {
      label: "ISKCON Bangalore, Mokshada Ekadashi",
      url: "https://www.iskconbangalore.org/blog/?p=5593",
    },
    iskconDwarka: {
      label: "ISKCON Dwarka, Mokshada Ekadashi",
      url: "https://iskcondwarka.org/blogs/mokshada-ekadashi-the-path-to-liberation-and-divine-grace/",
    },
    gita1035: {
      label: "Bhagavad Gita 10.35",
      detail: "Mahabharata, Bhishma Parva",
    },
    incredibleVaikunta: {
      label: "Incredible India, Vaikunta Ekadasi",
      url: "https://www.incredibleindia.gov.in/en/festivals-and-events/andhra-pradesh/vaikunta-ekadasi",
    },
    wikiSrirangamIsland: {
      label: "Wikipedia, Srirangam Island",
      url: "https://en.wikipedia.org/wiki/Srirangam_Island",
    },
    incredibleSrirangam: {
      label: "Incredible India, Sri Ranganathaswamy Temple",
      url: "https://www.incredibleindia.gov.in/en/tamil-nadu/tiruchirappalli/sri-ranganathaswamy-temple",
    },
    wikiSrirangam: {
      label: "Wikipedia, Srirangam",
      detail: "secondary",
    },
    liveChennai: {
      label: "LiveChennai, 9 December 2026",
      detail: "Srirangam Vaikunta Ekadasi festival schedule",
      url: "https://www.livechennai.com/detailnews.asp?catid=7&newsid=85415",
    },
    ttdNews: {
      label: "TTD news, Vaikunta Dvadashi Chakrasnanam",
      url: "https://news.tirumala.org/?p=39379",
    },
    hansIndia2015: {
      label: "The Hans India, 23 December 2015",
      detail: "Religious fervour marks Dwadasi Chakra Snanam",
      url: "https://www.thehansindia.com/posts/index/Andhra-Pradesh/2015-12-23/Religious-fervour-marks-Dwadasi-Chakra-Snanam/194979",
    },
    hansIndiaChakra: {
      label: "The Hans India, Sacred Chakrasnanam held at Swami Pushkarini in Tirumala",
      url: "https://assets.thehansindia.com/andhra-pradesh/sacred-chakrasnanam-held-at-swami-pushkarini-in-tirumala-1035515",
    },
    hindutoneTtd: {
      label: "Hindutone, TTD ten-day Vaikuntha Dwara Darshanam, 30 December 2025 to 8 January 2026",
      url: "https://hindutone.com/tirumala/ttd-announces-10-day-vaikuntha-dwara-darshanam-from-dec-30-2025-to-jan-8-2026-major-boost-for-common-devotees/",
    },
    deccanTtd: {
      label: "Deccan Chronicle, TTD schedule for the ten-day Vaikuntha Dwara Darshan",
      url: "https://www.deccanchronicle.com/southern-states/andhra-pradesh/ttd-schedule-for-10-day-vaikuntha-dwara-darshan-and-other-darshans-ticket-quota-from-november-28-2008548",
    },
    airMahotsav: {
      label: "All India Radio, 5 December 2026",
      detail: "International Gita Jayanti Mahotsav inaugurated",
      url: "https://newsonair.gov.in/haryana-governor-ashim-kumar-ghosh-inaugurates-international-gita-jayanti-mahotsav/",
    },
    gktoday: {
      label: "GKToday, International Gita Mahotsav 2026 begins in Kurukshetra",
      url: "https://www.gktoday.in/international-gita-mahotsav-2026-begins-in-kurukshetra/",
    },
    smtSingapore: {
      label: "Sri Mariamman Temple, Singapore, event listing",
      url: "https://smt.org.sg/Services/Event/636",
    },
    hebSingapore: {
      label: "Hindu Endowments Board, Singapore",
      url: "https://heb.org.sg/?p=12602",
    },
    glofas: {
      label: "Copernicus Emergency Management Service, GloFAS, through the Open-Meteo Flood API",
      detail: "modelled daily river discharge, 1997 to 2025; the week's 10th, 50th and 90th percentile; CC BY 4.0",
      url: "https://open-meteo.com/en/docs/flood-api",
    },
  },
};
