import type { Lang } from "@/lib/locales";
import { operatorLine } from "@/content/operator";

/* ---------------------------------------------------------------------------
   Privacy and terms.

   THESE ARE DRAFTS, AND THEY DESCRIBE WHAT THE CODE ACTUALLY DOES. Every
   sentence here was written against a real line in the repo: the processors
   are the ones that hold data, the deletion promise is what
   src/app/[lang]/(app)/settings/account/actions.ts performs, the browser's
   own keeping is src/lib/web/stores.ts and src/lib/web/files.ts, the portrait claim is what
   src/lib/portrait.ts and src/lib/blob.ts do, and the sankalp claim is what
   src/lib/patra-view.ts makes structurally true. If any of those change, this
   changes in the same commit.

   They still want a lawyer's eye before launch, and one question in
   particular is the owner's to answer: the paragraph on purchases made
   before 14 December 2026, when the site sold mornings. The company that runs the site is in src/content/operator.ts.

   WRITTEN TO BE READ. Short sentences, no defined terms, no "the Company".
   Somebody who wants to know whether we keep their photograph should find that
   out in one screen, not by parsing a definition.
   --------------------------------------------------------------------------- */

const en = {
  privacy: {
    meta: {
      title: "Privacy | Snanify",
      description:
        "What Snanify holds, who processes it, how long it stays, and how to have all of it deleted.",
    },
    title: "What we hold",
    head: { title: "What we {accent}.", accent: "hold" },
    lede: "In short: on this website your sheet and your mornings stay in your own browser. An account holds your email address, and an account from before 14 December 2026 also holds the sheet saved with it and one line for each morning kept with it. One button deletes all of that.",
    updated: "Version 5, December 2026.",

    sections: [
      {
        h: "What stays in your browser",
        body: [
          "The website keeps your sheet in your own browser: your place, the water, the names, the prayer, your sankalp, your photograph and every Sankalp Patra. They stay on your device, and only you open them.",
          "Your names, your photograph, your sankalp, the city you chose and the location from \"Use my location\" stay in this browser. Your names and photograph leave it only on a Sankalp Patra you send yourself, and signing in sends your email address alone.",
        ],
      },
      {
        h: "What an account gives us",
        body: [
          "An email address, so you can sign in and so your morning reminder reaches you.",
          "For an account from before 14 December 2026, the sheet saved with it: the water, the names, a prayer if you picked one, your sankalp, and a photograph if you uploaded one.",
          "Your time zone and the hour of your reminder.",
        ],
      },
      {
        h: "What we make",
        body: [
          "For each morning kept with an account before 14 December 2026, one row: the date, the water, the river's published figure that day, the sky computed for that instant, and a seed.",
          "For purchases made before 14 December 2026, the record of each one and the ledger of mornings added and spent stay with the account.",
        ],
      },
      {
        h: "Your photograph",
        body: [
          "On this website your photograph is cropped and turned grey in your browser, and kept there.",
          "A photograph saved with an account is never stored as you sent it. It is cropped, turned grey and stripped of its metadata, including the location a phone camera writes into a file, and only that version is kept.",
          "It is stored at a web address nobody can guess, and it appears on your own Sankalp Patra. It is deliberately left off the card that unfurls when somebody pastes your link into a chat.",
        ],
      },
      {
        h: "Your sankalp",
        body: [
          "Your own words are shown to you and to nobody else. They are not on the sheet anyone else can open, not in the link preview, and not returned by any lookup.",
          "We do not open it.",
        ],
      },
      {
        h: "Who else touches it",
        rows: [
          { k: "Clerk", v: "Sign-in. Holds your email address and your session." },
          { k: "Neon", v: "The database: an account's saved sheet, its register and its sheets." },
          { k: "Vercel", v: "Hosting, file storage, and page counts with no cookies." },
          { k: "Resend", v: "Your morning reminder, and nothing else." },
          { k: "Meta", v: "Measures our ads. In the EU, the EEA, the UK and Switzerland, only after you accept. See below." },
          { k: "Stripe", v: "The payments made before 14 December 2026, and their records. Snanify is free today." },
        ],
      },
      {
        h: "Measuring our ads",
        consent: true,
        body: [
          "This site loads the Meta Pixel: from your first visit outside the EU, the EEA, the UK and Switzerland, and inside them only after you accept the cookie notice. It sets Meta's cookie and tells Meta which pages you open, and when you keep your first morning. That is how we learn which of our ads bring people who stay.",
          "Your sankalp, your names, your photograph and your sheets stay out of it.",
          "In the EU, the EEA, the UK and Switzerland, the Pixel loads only after you accept. Your answer lasts six months, and you can change it here at any time.",
        ],
      },
      {
        h: "What we never do",
        body: [
          "No session replay anywhere on this site. Nothing records the screen where you type your sankalp.",
          "Your email address is never sold, rented or passed to Meta.",
        ],
      },
      {
        h: "Deleting everything",
        body: [
          "On this website, your browser holds your sheet and your Patras: clear this site's data there and they are gone.",
          "An account has a button under Settings, then Account. It removes your photograph and your rendered sheets from storage, then your account and every row attached to it, then your sign-in.",
          "Links to those Sankalp Patras stop working, including ones you have already sent. That is the trade, and it is worth knowing before you press it.",
          "Some of it lives on in backups for a short period before those expire, and Stripe keeps the records of payments made before 14 December 2026 for as long as the law requires.",
        ],
      },
      {
        id: "app",
        h: "In the Snanify app",
        body: [
          "The app works without an account. On first open it makes a random number for the install, the app's own device id. It never reads the phone's advertising identifier.",
          "With that number the app sends the platform, the system and app versions, the phone's language, the edition you read (English or Hindi), your time zone, and the share link that brought the install, when one did.",
          "It reports ten moments: the first open, the place set, the setup done, a snan started, a snan done, a share pressed, a share opened, a second visit, reminders allowed and an account made. Each carries its time and at most the water, the morning number and how the place was chosen.",
          "Our server reads your country from each request. Your IP address, region, city and phone model are kept as well, except in the EU, the EEA, the UK and Switzerland, where the app asks first and keeps them only after your yes.",
          "Your names, your sankalp and your photograph stay on the phone until you make an account. Your GPS fix, the Patra images, the reminders and your settings always stay on the phone.",
        ],
      },
      {
        id: "app-account",
        h: "An account in the app, if you make one",
        body: [
          "The account is optional. You sign in with Apple, Google or a code sent by email, through Clerk. Clerk holds your email address, your name when Apple or Google passes it on, and an account number.",
          "The account backs up your sheet so a new phone can draw it again: the place (a GPS place rounded to about 11 km, or the city you chose), the water, the prayer, up to five names, the sankalp, one line for each Patra (the day, the water, the morning number, the tithi, the river reading, that morning's sankalp, whether you shared it), and your photograph, once, at an address nobody can guess.",
          "From then on the install's number and its moments are joined to the account.",
        ],
        rows: [
          { k: "Vercel", v: "Hosting, and the photograph's storage." },
          { k: "Neon", v: "The database: the install records, the moments and the backups." },
          { k: "Clerk", v: "Sign-in: your email address, your name if Apple or Google passes it on, the account number." },
          { k: "Apple, Google", v: "Only their own sign-in, when you choose it." },
        ],
      },
      {
        id: "app-delete",
        h: "Deleting your app account",
        body: [
          "In the app: Settings, Your account, Delete my account. One press removes the backup, the photograph and the account, then your sign-in at Clerk. The install's record and its moments stay, joined to no account, and everything on your phone stays on your phone.",
          "Without the app: write to hello@snanify.com from the email address on the account and ask us to delete it. We delete the same things within a month and write back when it is done.",
          "Removing the app from your phone removes everything it kept there.",
        ],
      },
      {
        h: "Asking us anything",
        body: [
          "Write to hello@snanify.com. If you are in the UK or the EU you have the right to a copy of what we hold, to have it corrected, and to have it deleted, and the delete button is the fastest way to the last one.",
        ],
      },
      {
        h: "Who runs Snanify",
        body: [
          `${operatorLine("en")}. This company is responsible for your data, the controller in the words of the GDPR.`,
        ],
      },
    ],
  },

  terms: {
    meta: {
      title: "Terms | Snanify",
      description: "What Snanify is, how a morning works, and what we can be held to.",
    },
    title: "How it works",
    head: { title: "How it {accent}.", accent: "works" },
    lede: "A free snan. Three minutes with a river's published figure for the day, and the Sankalp Patra it leaves you.",
    updated: "Version 3, December 2026.",

    sections: [
      {
        h: "What a morning is",
        body: [
          "You choose a water, write your own sankalp, and sit for about three minutes. At the end, a Sankalp Patra is made: a sheet carrying the names you added, the river's published figure for that day, the panchang for that instant, and a seed anyone can recompute.",
          "The practice is yours from start to finish. No rite is performed for you by anybody, at any ghat, and we claim nothing about what a morning does beyond what is printed on the sheet.",
        ],
      },
      {
        h: "Free to use",
        body: [
          "The snan, the Sankalp Patra and every page of this site are free. Sit as often as you like; each day keeps one Sankalp Patra.",
          "Your sheet and your Patras live in your own browser. Clearing the browser's data for this site clears them.",
        ],
      },
      {
        h: "Purchases before 14 December 2026",
        body: [
          "Until 14 December 2026 the site sold mornings in packs. Each of those purchases stays final, under the terms it was made under, and questions about one go to hello@snanify.com. Your statutory rights as a consumer stay as they are.",
        ],
      },
      {
        h: "The figures on your sheet",
        body: [
          "River flow is modelled discharge from the Copernicus Emergency Management Service global flood model, read through Open-Meteo, published once a day and licensed CC BY 4.0. It is a model at a calibrated grid cell, not an instrument at the ghat, and every surface says so.",
          "Tithi, nakshatra and the muhurat windows are computed here from the moon's position. Where a timing has no named source behind it yet, it is labelled provisional.",
          "We do not guarantee that an upstream source stays available. If a feed is quiet, your sheet stands on the 1997 to 2025 seasonal median for that week and says that is what it is showing.",
        ],
      },
      {
        h: "Your account",
        body: [
          "An account is optional. Keep your sign-in to yourself. Tell us at hello@snanify.com if you think somebody else has reached it.",
          "We may close an account that is used to harass somebody, to impersonate them, or to break the law. We will say why.",
        ],
      },
      {
        h: "What we can be held to",
        body: [
          "We will run the service with reasonable care. If something goes wrong that is our fault, what we owe you is limited to what you paid us in the twelve months before it.",
          "Nothing here limits anything that cannot be limited by law, including liability for death, personal injury, or fraud.",
        ],
      },
      {
        h: "Changes",
        body: [
          "If these terms change, the version and date at the top change with them.",
          "Write to hello@snanify.com about anything here.",
        ],
      },
      {
        h: "Who runs Snanify",
        body: [`${operatorLine("en")}.`],
      },
      {
        /** The anchor every picture on the site links to (src/content/live/pictures.ts). */
        id: "image-credits",
        h: "Image credits",
        body: [
          "The pictures of the six waters are photographs from Wikimedia Commons, reduced to five tones of ink for this site. Each one is credited here with its photographer and its licence. The ink versions of the CC BY-SA photographs are shared under the same licence.",
        ],
        /** The credit line under each picture's name, filled from pictures.ts. */
        credit: "Photograph by {author}, {license}.",
      },
    ],
  },
  /** The one press at the end of both pages, inviting the snan. */
  close: { title: "Your river, tomorrow morning.", cta: "Begin your snan" },
};

const hi = {
  privacy: {
    meta: {
      title: "गोपनीयता | Snanify",
      description:
        "स्नानिफ़ाई क्या रखती है, कौन उसे संभालता है, कितने समय तक, और सब कुछ कैसे मिटाया जाए।",
    },
    title: "हम क्या रखते हैं",
    head: { title: "हम क्या {accent}", accent: "रखते हैं" },
    lede: "संक्षेप में: इस वेबसाइट पर आपका पत्र और आपकी सुबहें आपके अपने ब्राउज़र में रहती हैं। खाते में आपका ईमेल पता रहता है, और 14 दिसंबर 2026 से पहले के खाते में उसके साथ सहेजा पत्र और उसके साथ निभाई हर सुबह की एक पंक्ति भी। एक बटन वह सब मिटा देता है।",
    updated: "संस्करण ५, दिसंबर २०२६।",

    sections: [
      {
        h: "जो आपके ब्राउज़र में रहता है",
        body: [
          "वेबसाइट आपका पत्र आपके अपने ब्राउज़र में रखती है: आपका स्थान, जल, नाम, प्रार्थना, आपका संकल्प, आपका चित्र और हर संकल्प पत्र। ये आपके डिवाइस पर रहते हैं, और इन्हें केवल आप खोलते हैं।",
          "आपके नाम, आपका चित्र, आपका संकल्प, आपका चुना शहर और \"मेरी लोकेशन इस्तेमाल कीजिए\" से मिला स्थान इसी ब्राउज़र में रहते हैं। आपके नाम और चित्र केवल उस संकल्प पत्र पर बाहर जाते हैं जिसे आप स्वयं भेजते हैं, और प्रवेश करने पर केवल आपका ईमेल पता जाता है।",
        ],
      },
      {
        h: "खाता हमें क्या देता है",
        body: [
          "एक ईमेल पता, ताकि आप प्रवेश कर सकें और आपकी प्रातःकालीन सूचना आप तक पहुँचे।",
          "14 दिसंबर 2026 से पहले के खाते के लिए, उसके साथ सहेजा पत्र: जल, जोड़े हुए नाम, कोई प्रार्थना यदि आपने चुनी, आपका संकल्प, और चित्र यदि आपने चढ़ाया।",
          "आपका समय-क्षेत्र और आपकी सूचना की घड़ी।",
        ],
      },
      {
        h: "जो हम बनाते हैं",
        body: [
          "14 दिसंबर 2026 से पहले खाते के साथ निभाई हर सुबह के लिए एक पंक्ति: दिनांक, जल, उस दिन नदी का प्रकाशित अंक, उस क्षण का गणना किया आकाश, और एक बीज।",
          "14 दिसंबर 2026 से पहले की ख़रीदों का अभिलेख, और जोड़ी और खर्च हुई सुबहों की पंजिका, खाते के साथ रहते हैं।",
        ],
      },
      {
        h: "आपका चित्र",
        body: [
          "इस वेबसाइट पर आपका चित्र आपके ब्राउज़र में ही काटा और श्वेत-श्याम किया जाता है, और वहीं रहता है।",
          "खाते के साथ सहेजा चित्र वैसा कभी नहीं रखा जाता जैसा आपने भेजा। उसे काटा जाता है, श्वेत-श्याम किया जाता है, और उसका मेटाडेटा हटा दिया जाता है, जिसमें वह स्थान भी है जो फ़ोन का कैमरा फ़ाइल में लिख देता है। केवल वही रूप रखा जाता है।",
          "वह ऐसे पते पर रहता है जिसका अनुमान कोई नहीं लगा सकता, और आपके अपने संकल्प पत्र पर दिखता है। जो कार्ड किसी चैट में कड़ी चिपकाने पर खुलता है, उस पर वह जानबूझकर नहीं रखा जाता।",
        ],
      },
      {
        h: "आपका संकल्प",
        body: [
          "आपके अपने शब्द केवल आपको दिखते हैं। वे उस पत्र पर नहीं जो कोई और खोल सकता है, न कड़ी की झलक में, और न किसी खोज के उत्तर में।",
          "हम उसे खोलते नहीं।",
        ],
      },
      {
        h: "और कौन इसे छूता है",
        rows: [
          { k: "Clerk", v: "प्रवेश। आपका ईमेल पता और आपका सत्र।" },
          { k: "Neon", v: "आँकड़ा-कोष: खाते का सहेजा पत्र, उसकी पंजिका और उसके पत्र।" },
          { k: "Vercel", v: "होस्टिंग, फ़ाइल भंडारण, और बिना कुकी के पृष्ठ-गणना।" },
          { k: "Resend", v: "आपकी प्रातःकालीन सूचना, इसके अतिरिक्त कुछ नहीं।" },
          { k: "Meta", v: "हमारे विज्ञापनों का मापन। यूरोपीय संघ, ईईए, ब्रिटेन और स्विट्ज़रलैंड में केवल आपकी स्वीकृति के बाद। नीचे देखिए।" },
          { k: "Stripe", v: "14 दिसंबर 2026 से पहले के भुगतान, और उनके अभिलेख। आज Snanify निःशुल्क है।" },
        ],
      },
      {
        h: "हमारे विज्ञापनों का मापन",
        consent: true,
        body: [
          "यह साइट Meta Pixel लोड करती है: यूरोपीय संघ, ईईए, ब्रिटेन और स्विट्ज़रलैंड से बाहर पहली बार आते ही, और उनके भीतर केवल तब, जब आप कुकी सूचना स्वीकार करें। वह Meta की कुकी रखता है और Meta को बताता है कि आप कौन-से पृष्ठ खोलते हैं, और कब आप अपनी पहली सुबह निभाते हैं। इसी से हम जानते हैं कि हमारे कौन-से विज्ञापन ऐसे लोगों को लाते हैं जो रुकते हैं।",
          "आपका संकल्प, आपके नाम, आपका चित्र और आपके पत्र इससे बाहर रहते हैं।",
          "यूरोपीय संघ, ईईए, ब्रिटेन और स्विट्ज़रलैंड में Pixel केवल आपकी स्वीकृति के बाद लोड होता है। आपका उत्तर छह महीने रहता है, और आप उसे यहाँ कभी भी बदल सकते हैं।",
        ],
      },
      {
        h: "जो हम कभी नहीं करते",
        body: [
          "इस साइट पर कहीं कोई सत्र-रिकॉर्डिंग नहीं। जिस स्क्रीन पर आप संकल्प लिखते हैं, उसे कुछ भी दर्ज नहीं करता।",
          "आपका ईमेल पता न बेचा जाता है, न किराए पर दिया जाता है, न Meta को दिया जाता है।",
        ],
      },
      {
        h: "सब कुछ मिटाना",
        body: [
          "इस वेबसाइट पर आपका पत्र और आपके संकल्प पत्र आपके ब्राउज़र में रहते हैं: वहाँ इस साइट का डेटा साफ़ कीजिए, और वे मिट जाते हैं।",
          "खाते का अपना बटन है, सेटिंग्स में, फिर खाता में। वह पहले आपका चित्र और बने हुए पत्र भंडार से हटाता है, फिर आपका खाता और उससे जुड़ी हर पंक्ति, फिर आपका प्रवेश।",
          "उन संकल्प पत्रों की कड़ियाँ काम करना बंद कर देती हैं, वे भी जो आपने पहले भेजी हैं। यही सौदा है, और दबाने से पहले यह जान लेना ठीक है।",
          "कुछ अंश थोड़े समय तक बैकअप में रहते हैं और फिर समाप्त हो जाते हैं, और 14 दिसंबर 2026 से पहले के भुगतानों के अभिलेख Stripe के पास उतने समय रहते हैं जितना कानून कहता है।",
        ],
      },
      {
        id: "app",
        h: "Snanify ऐप में",
        body: [
          "ऐप बिना खाते के चलता है। पहली बार खुलते ही वह इस इंस्टॉल के लिए एक यादृच्छिक संख्या बनाता है, ऐप की अपनी डिवाइस-संख्या। फ़ोन का विज्ञापन-पहचानकर्ता वह कभी नहीं पढ़ता।",
          "उस संख्या के साथ ऐप भेजता है: प्लैटफ़ॉर्म, सिस्टम और ऐप का संस्करण, फ़ोन की भाषा, आप कौन-सा संस्करण पढ़ते हैं (हिंदी या अंग्रेज़ी), आपका समय-क्षेत्र, और वह साझा कड़ी जिससे इंस्टॉल आया, यदि आया।",
          "वह दस क्षण बताता है: पहली बार खुलना, स्थान चुनना, तैयारी पूरी होना, स्नान शुरू होना, स्नान पूरा होना, साझा बटन दबाना, साझा खुलना, दूसरी बार आना, रिमाइंडर की अनुमति, और खाता बनना। हर क्षण के साथ उसका समय जाता है, और अधिक से अधिक जल, सुबह की संख्या, और स्थान कैसे चुना गया।",
          "हमारा सर्वर हर अनुरोध से आपका देश पढ़ता है। आपका IP पता, प्रदेश, शहर और फ़ोन का मॉडल भी रखे जाते हैं, सिवाय यूरोपीय संघ, ईईए, ब्रिटेन और स्विट्ज़रलैंड के, जहाँ ऐप पहले पूछता है और आपकी हाँ के बाद ही उन्हें रखता है।",
          "खाता बनने तक आपके नाम, आपका संकल्प और आपका चित्र फ़ोन पर रहते हैं। आपका GPS स्थान, पत्रों के चित्र, रिमाइंडर और आपकी सेटिंग सदा फ़ोन पर रहते हैं।",
        ],
      },
      {
        id: "app-account",
        h: "ऐप में खाता, यदि आप बनाएँ",
        body: [
          "खाता आपकी इच्छा पर है। आप Apple, Google या ईमेल से आए कोड से, Clerk के माध्यम से, प्रवेश करते हैं। Clerk आपका ईमेल पता रखता है, आपका नाम जब Apple या Google उसे आगे दें, और एक खाता-संख्या।",
          "खाता आपके पत्र का बैकअप रखता है, ताकि नया फ़ोन उसे फिर से बना सके: स्थान (GPS स्थान लगभग 11 कि.मी. तक गोल किया हुआ, या आपका चुना शहर), जल, प्रार्थना, पाँच तक नाम, संकल्प, हर पत्र की एक पंक्ति (दिन, जल, सुबह की संख्या, तिथि, नदी का अंक, उस सुबह का संकल्प, और क्या आपने उसे साझा किया), और आपका चित्र, एक बार, ऐसे पते पर जिसका अनुमान कोई नहीं लगा सकता।",
          "उसके बाद से इंस्टॉल की संख्या और उसके क्षण खाते से जुड़ जाते हैं।",
        ],
        rows: [
          { k: "Vercel", v: "होस्टिंग, और चित्र का भंडारण।" },
          { k: "Neon", v: "आँकड़ा-कोष: इंस्टॉल के अभिलेख, क्षण और बैकअप।" },
          { k: "Clerk", v: "प्रवेश: आपका ईमेल पता, आपका नाम यदि Apple या Google उसे आगे दें, और खाता-संख्या।" },
          { k: "Apple, Google", v: "केवल उनका अपना प्रवेश, जब आप उसे चुनें।" },
        ],
      },
      {
        id: "app-delete",
        h: "ऐप का खाता मिटाना",
        body: [
          "ऐप में: सेटिंग्स, आपका खाता, मेरा खाता हटाइए। एक बार दबाने से बैकअप, चित्र और खाता हट जाते हैं, फिर Clerk पर आपका प्रवेश। इंस्टॉल का अभिलेख और उसके क्षण रहते हैं, किसी खाते से जुड़े बिना, और आपके फ़ोन पर जो है वह आपके फ़ोन पर रहता है।",
          "ऐप के बिना: खाते वाले ईमेल पते से hello@snanify.com पर लिखिए और मिटाने को कहिए। हम एक महीने के भीतर वही सब मिटाते हैं और काम होने पर उत्तर देते हैं।",
          "फ़ोन से ऐप हटाने पर वह सब हट जाता है जो ऐप ने वहाँ रखा था।",
        ],
      },
      {
        h: "कुछ भी पूछना हो",
        body: [
          "hello@snanify.com पर लिखिए। यदि आप ब्रिटेन या यूरोपीय संघ में हैं, तो आपको अधिकार है कि हम जो रखते हैं उसकी प्रति लें, उसे सुधरवाएँ, और मिटवाएँ; मिटाने का सबसे तेज़ रास्ता वही बटन है।",
        ],
      },
      {
        h: "Snanify कौन चलाता है",
        body: [
          `${operatorLine("hi")}। आपके डेटा की ज़िम्मेदारी इसी कंपनी की है, GDPR के शब्दों में डेटा नियंत्रक।`,
        ],
      },
    ],
  },

  terms: {
    meta: {
      title: "शर्तें | Snanify",
      description: "Snanify क्या है, एक सुबह कैसे चलती है, और हम किसके लिए उत्तरदायी हैं।",
    },
    title: "यह कैसे चलता है",
    head: { title: "यह कैसे {accent}", accent: "चलता है" },
    lede: "एक निःशुल्क स्नान। उस दिन नदी के प्रकाशित अंक के साथ तीन मिनट, और जो संकल्प पत्र वह छोड़ जाता है।",
    updated: "संस्करण ३, दिसंबर २०२६।",

    sections: [
      {
        h: "एक सुबह क्या है",
        body: [
          "आप जल चुनते हैं, अपना संकल्प लिखते हैं, और लगभग तीन मिनट बैठते हैं। अंत में एक संकल्प पत्र बनता है: एक पत्र जिस पर आपके जोड़े हुए नाम, उस दिन नदी का प्रकाशित अंक, उस क्षण का पंचांग, और एक बीज होता है जिसे कोई भी पुनः बना सकता है।",
          "साधना आदि से अंत तक आपकी है। किसी घाट पर, किसी के द्वारा, आपकी ओर से कोई अनुष्ठान नहीं होता, और पत्र पर जो छपा है उससे आगे कुछ नहीं कहा जाता।",
        ],
      },
      {
        h: "निःशुल्क",
        body: [
          "स्नान, संकल्प पत्र और इस साइट का हर पृष्ठ निःशुल्क है। जितनी बार चाहें बैठिए; हर दिन एक संकल्प पत्र रहता है।",
          "आपका पत्र और आपके संकल्प पत्र आपके अपने ब्राउज़र में रहते हैं। ब्राउज़र में इस साइट का डेटा साफ़ करने से वे साफ़ हो जाते हैं।",
        ],
      },
      {
        h: "14 दिसंबर 2026 से पहले की ख़रीद",
        body: [
          "14 दिसंबर 2026 तक साइट सुबहें पैक में बेचती थी। उनमें से हर ख़रीद अंतिम है, उन्हीं शर्तों पर जिन पर वह हुई, और उसके बारे में प्रश्न hello@snanify.com पर लिखिए। उपभोक्ता के रूप में आपके वैधानिक अधिकार यथावत रहते हैं।",
        ],
      },
      {
        h: "आपके पत्र के अंक",
        body: [
          "नदी का प्रवाह कोपरनिकस एमरजेंसी मैनेजमेंट सर्विस के वैश्विक बाढ़-मॉडल से आता है, ओपन-मीटियो के माध्यम से पढ़ा जाता है, दिन में एक बार प्रकाशित होता है, और CC BY 4.0 के अंतर्गत है। वह घाट पर लगे यंत्र का पाठ नहीं, बल्कि एक बैठाए हुए ग्रिड-कोष्ठ पर मॉडल है, और हर जगह यही कहा जाता है।",
          "तिथि, नक्षत्र और मुहूर्त यहीं चंद्रमा की स्थिति से गणना होते हैं। जिस समय के पीछे अभी कोई नामित स्रोत नहीं, वह 'अस्थायी' अंकित रहता है।",
          "हम यह नहीं कह सकते कि कोई बाहरी स्रोत सदा उपलब्ध रहेगा। यदि फ़ीड मौन हो, तो आपका पत्र उस सप्ताह के १९९७ से २०२५ के ऋतु-मध्यक पर टिकता है और यही बताता है कि वह क्या दिखा रहा है।",
        ],
      },
      {
        h: "आपका खाता",
        body: [
          "खाता वैकल्पिक है। अपना प्रवेश अपने पास रखिए। यदि लगे कि कोई और उस तक पहुँच गया है, तो hello@snanify.com पर बताइए।",
          "जिस खाते का उपयोग किसी को परेशान करने, किसी का रूप धरने, या कानून तोड़ने के लिए हो, उसे हम बंद कर सकते हैं। कारण भी बताएँगे।",
        ],
      },
      {
        h: "हम किसके लिए उत्तरदायी हैं",
        body: [
          "हम सेवा उचित सावधानी से चलाएँगे। यदि हमारी चूक से कुछ बिगड़े, तो हम पर उतना ही दायित्व है जितना आपने पिछले बारह महीनों में हमें दिया।",
          "यहाँ लिखा कुछ भी उन बातों को सीमित नहीं करता जिन्हें कानून सीमित नहीं होने देता, जिनमें मृत्यु, शारीरिक क्षति या कपट का दायित्व सम्मिलित है।",
        ],
      },
      {
        h: "परिवर्तन",
        body: [
          "ये शर्तें बदलें तो ऊपर का संस्करण और तिथि भी बदलते हैं।",
          "इनमें से किसी बात पर hello@snanify.com पर लिखिए।",
        ],
      },
      {
        h: "Snanify कौन चलाता है",
        body: [`${operatorLine("hi")}।`],
      },
      {
        id: "image-credits",
        h: "चित्र-श्रेय",
        body: [
          "छह जलों के चित्र Wikimedia Commons के छायाचित्र हैं, जिन्हें इस साइट के लिए स्याही के पाँच रंगों में छापा गया है। हर चित्र का श्रेय यहाँ उसके छायाकार और उसके लाइसेंस के साथ है। CC BY-SA छायाचित्रों के स्याही वाले रूप उसी लाइसेंस के अंतर्गत साझा हैं।",
        ],
        credit: "छायाचित्र: {author}, {license}।",
      },
    ],
  },
  /** The one press at the end of both pages, inviting the snan. */
  close: { title: "कल सुबह, आपकी नदी।", cta: "अपना स्नान शुरू कीजिए" },
};

export const legalContent = { en, hi } satisfies Record<Lang, typeof en>;
