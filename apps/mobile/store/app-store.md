# The App Store listing, built for search

**In App Store Connect since 3 December 2026** (app 6842399246, version 1.0, build 7):
every field below, in en-US, en-GB, en-CA, en-AU and hi, the twenty screenshots, Lifestyle
and Reference, the 4+ answers, free, every territory but mainland China (it needs an ICP
filing), the review notes. `node apps/mobile/store/asc/push.mjs` sends it again after an
edit here; `asc/verify.mjs` reads back what Apple holds.

The Apple listing at full volume: every indexed field filled, a separate keyword set for each
English storefront locale, ten screenshots in the campaign layer, in English and Hindi.
`play.md` holds the Google Play words; this file is what goes into App Store
Connect.

The two rules hold on every line: nothing claims a rite happened, nothing promises an
outcome. Inside them, every claim here is true and checkable in the app: the river's real
published flow, how it compares with the same time of year since 1997, six waters, the muhurat for your own city, the family's
names on the sheet, WhatsApp, free, two languages. The flow is never called "measured".

Counts are characters; `node apps/mobile/store/screens/count.mjs` checks every block against
its limit (keywords in UTF-8 bytes, which is how Apple counts them).

## How Apple search reads a listing

- **Indexed:** the name (30), the subtitle (30), the keyword field (100 bytes), the developer
  name, and in-app purchase names. **Not indexed:** the description and the promotional text.
  So the description sells, and the three short fields carry the search.
- **A word counts once.** A word in the name or subtitle is wasted in the keyword field. Apple
  joins words across the three fields ("brahma" in keywords and "Muhurat" in the subtitle
  ranks for "brahma muhurat"), so single words, commas, no spaces.
- **Each storefront reads more than one locale.** Filling every locale Apple reads for a
  storefront multiplies the keyword field. The mapping as Apple published it (confirm against
  Apple's current "Localizations" table in App Store Connect help before relying on it):

| Storefront | Locales Apple indexes | Our sets |
| --- | --- | --- |
| United States | en-US | A |
| United Kingdom | en-GB | B |
| India | en-GB, hi | B, Hindi |
| UAE, Qatar, Kuwait, Oman, Bahrain | en-GB, ar | B |
| Singapore | en-GB, zh-Hans | B |
| Canada | en-CA, fr-CA | C |
| Australia, New Zealand | en-AU | C |

The listing is in English and Hindi only, so the Spanish (Mexico) slot that the US storefront also reads stays empty.

**Categories.** Primary: Lifestyle. Secondary: Reference (the panchang and the muhurat
table). **Age rating** 4+. **Price** free, no in-app purchases. **Support URL**
`https://www.snanify.com/faq`. **Marketing URL** `https://www.snanify.com`. **Privacy**
`https://www.snanify.com/privacy`.

---

## English

### Name, 30

Every English locale. The four words people type: the river, the snan, the panchang.

```
Snanify: Ganga Snan & Panchang
```

### Subtitle, 30

The default, for search:

```
Hindu Calendar, Muhurat, Tithi
```

Per locale, so each storefront ranks for a different pair (Apple indexes each locale's own
subtitle):

| Locale | Subtitle | Count |
| --- | --- | --- |
| en-US | `Hindu Calendar, Muhurat, Tithi` | 30 |
| en-GB | `Brahma Muhurat & Ekadashi Days` | 30 |
| en-CA, en-AU | `Hindu Calendar, Muhurat, Tithi` | 30 |

The sell-first alternative, if the owner prefers a promise to a keyword line:
`Your river, 3 minutes a day` (27).

### Keywords, 100 bytes

None repeats a word from the name or the subtitle of its own locale.

**Set A, en-US**

```
sankalp,ekadashi,purnima,amavasya,brahma,sankranti,kartik,haridwar,prayagraj,varanasi,meditation
```

**Set B, en-GB** (the UK, India, the Gulf, Singapore)

```
hindu,calendar,tithi,panchangam,sankalp,purnima,amavasya,haridwar,varanasi,kumbh,gayatri,diaspora
```

Varanasi is in sets A and B and in the long Hindi line, because people search the Ganga by
its best-known city. The app's Ganga ghats are Haridwar and Prayagraj, so if a reviewer
objects, Varanasi is the first word to drop.
**Set C, en-CA and en-AU**

```
sankalp,ekadashi,purnima,amavasya,brahma,sankranti,haridwar,prayagraj,yamuna,godavari,meditation
```


### Promotional text, 170

Not indexed, and changeable any day without review: use it for the next occasion.

```
Send your family a Sankalp Patra from your morning Ganga snan. Brahma muhurat and every tithi for your city. 200,000+ snans on snanify.com. Free.
```

For the days before an occasion, swap in (fill the date from the Muhurat tab):

```
Ekadashi is on [date]. Brahma muhurat for your city is already in the app. Sit with the Ganga, make your sankalp, send the family their Patra.
```

### Description

The first three lines show before "more": they carry the whole sale, which is the share. The family sees the morning, the Patra carries everyone's names, and it is free. The muhurat is the reason to open it on the other days.

```
Show your family your Ganga snan, every morning, from wherever you live. Sit three minutes with the real Ganga, make your sankalp, and send everyone a Sankalp Patra with their names on it, straight to WhatsApp. Free.

The snan and muhurat app for Indians across the world. More than 200,000 snans on snanify.com, now in your pocket.

A SANKALP PATRA FOR EVERYONE
Every morning you sit makes a new Sankalp Patra. Up to five names from your household, one per line. Your water and the day's flow. The tithi. Your distance from the river, your time and India's time. The prayer you chose, and your own photograph pinned on the ghat. From the second morning it counts your mornings: 7th morning, 21st morning, 108th. One press sends it to the family group.

YOUR MORNINGS, SEEN AT HOME
Your mother in Lucknow sees this morning's Ganga. Your brother in Toronto sees your 40th morning. Every Patra carries a link, so anyone in the family can sit their own snan tomorrow, free.

THE MUHURAT, TO THE MINUTE
Brahma muhurat for your own city, worked out from the sky above it, with a reminder the moment it begins. Ekadashi, Purnima, Amavasya, Sankranti and the great festivals, with the tithi of every day. Computed for each ghat and checked against Drik Panchang. Today's panchang sits on your first screen: tithi, nakshatra, sunrise, the moon, and the next seven days. Send it to the family in one press.

THREE MINUTES WITH THE REAL GANGA
The same five parts every morning, and only the river changes.
• The reading: today's flow and how it compares with the same time of year since 1997.
• The breath: the river rises for four seconds and falls for six.
• The sankalp: your own words, held under your thumb while the ink fills.
• The stillness: one minute over the night river.
• The mark: the morning writes itself into your register, and the Patra is ready to send.
A temple bell opens the snan, and each river plays its own running water under it. Your thumb feels every second of the sankalp.
The flow is the Ganga's published figure for the day, from the Copernicus GloFAS model at the ghat's grid cell, in plain words: very low to very high.

SIX SACRED WATERS
The Ganga at Har Ki Pauri, Haridwar. The Triveni Sangam at Prayagraj. The Yamuna at Vishram Ghat, Mathura. The Godavari at Ram Kund, Nashik. The Shipra at Ram Ghat, Ujjain. The Kaveri at Talakaveri. Each with today's flow, its sunrise, its next occasion and its traditions.

FREE, FOR THE WHOLE FAMILY
Snanify is free. No sign-up, no ads. Your first snan starts minutes after you open the app. Your names, your sankalp and your photograph stay on your phone. Sign in with Apple, Google or your email when you want your mornings on a new phone. Day or night, as you like it.

In English and Hindi.
```

### What's New, version 1.0

```
Snanify is here. Your Ganga snan, from home: three minutes with the river, your sankalp, and a Sankalp Patra for the family.
```

### What's New, version 1.1.3

```
Away from your city? Every time stays on your city's clock. The Snan tab says so, with one press to change city.

The next 60 days name each festival once: Vaikuntha Ekadashi, Makar Sankranti.

Hindi headings keep every mark, at every text size.

Larger text holds on every screen, on the smallest phone.
```

### What's New, version 1.1.2

```
Your first screen fits on one page: the river, today's panchang and one press to begin your snan.

Clear words on every screen, so you always know what comes next.

The river in plain words, from very low to very high, and how it compares with this time of year.

Every time on the 12-hour clock: 5:21 AM.

Edit your sheet, and today's Patra follows. The share carries its message to WhatsApp.

Sign in with Apple, Google or your email to keep your mornings on a new phone.
```

### What's New, version 1.1.0

```
Today's panchang, on your first screen: tithi, nakshatra, sunrise, the moon and Brahma muhurat for your own city, with the next seven days.

Send the day's panchang to the family in one press.

Your mornings in a row, your week and your month at a glance.

A temple bell opens your snan, seals your sankalp and closes the three minutes.

Running water plays under your snan, and your thumb feels every second of the sankalp.

Reminders name the day's tithi, and arrive the evening before a day you keep.

Day or night: choose in Settings.
```

---

## Hindi (`hi`)

### Name, 29

```
Snanify: गंगा स्नान और पंचांग
```

### Subtitle, 26

```
हिंदू कैलेंडर, मुहूर्त, तिथि
```

### Keywords

Apple counts 100 bytes, and Devanagari takes three bytes a letter. The safe line, under 100
bytes:

```
संकल्प,एकादशी,पूर्णिमा,ब्रह्म,मंत्र
```

If App Store Connect shows room left (it has accepted more Devanagari in some accounts), the
long line:

```
संकल्प,एकादशी,पूर्णिमा,अमावस्या,ब्रह्म,संक्रांति,हरिद्वार,प्रयागराज,वाराणसी,यमुना,ध्यान,मंत्र
```

### Promotional text

```
सुबह के गंगा स्नान से परिवार को संकल्प पत्र भेजिए। आपके शहर का ब्रह्म मुहूर्त और हर तिथि। snanify.com पर 2 लाख+ स्नान। मुफ़्त।
```

### Description

```
हर सुबह का गंगा स्नान, परिवार को दिखाइए, आप दुनिया में कहीं भी रहें। असली गंगा के साथ तीन मिनट बैठिए, संकल्प लीजिए, और सबको उनके नामों वाला संकल्प पत्र भेजिए, सीधे WhatsApp पर। मुफ़्त।

दुनिया भर के भारतीयों के लिए स्नान और मुहूर्त का ऐप। snanify.com पर 2 लाख से ज़्यादा स्नान, अब आपकी जेब में।

सबके लिए संकल्प पत्र
हर सुबह का स्नान एक नया संकल्प पत्र बनाता है। घर के पाँच तक नाम, हर नाम अपनी पंक्ति में। आपका जल और उस दिन का प्रवाह। तिथि। नदी से आपकी दूरी, आपका और भारत का समय। आपकी चुनी प्रार्थना, और घाट पर लगी आपकी अपनी तस्वीर। दूसरी सुबह से पत्र आपकी सुबहें गिनता है: 7वीं सुबह, 21वीं सुबह, 108वीं। एक बार दबाइए, और पत्र परिवार के ग्रुप में पहुँचता है।

घर तक पहुँचती सुबहें
लखनऊ में माँ आज सुबह की गंगा देखती हैं। टोरंटो में भाई आपकी 40वीं सुबह देखता है। हर पत्र के साथ एक लिंक जाता है, ताकि परिवार में कोई भी कल अपना स्नान खुद करे, मुफ़्त।

मुहूर्त, मिनट तक
ब्रह्म मुहूर्त आपके अपने शहर के आकाश से, और उसके शुरू होते ही रिमाइंडर। एकादशी, पूर्णिमा, अमावस्या, संक्रांति और बड़े पर्व, हर दिन की तिथि के साथ। हर घाट के लिए गणना, दृक पंचांग से मिलाकर। आज का पंचांग पहली स्क्रीन पर: तिथि, नक्षत्र, सूर्योदय, चंद्रमा, और अगले सात दिन। एक बार दबाकर परिवार को भेजिए।

असली गंगा के साथ तीन मिनट
हर सुबह वही पाँच हिस्से, बदलती है तो बस नदी।
• पाठ: आज का प्रवाह, और 1997 से साल के इसी समय से उसकी तुलना।
• श्वास: नदी चार सेकंड उठती है और छह सेकंड उतरती है।
• संकल्प: आपके अपने शब्द, अंगूठे के नीचे थामे हुए, जब तक स्याही भरती है।
• मौन: रात की नदी पर एक मिनट।
• चिह्न: सुबह आपके रजिस्टर में अपने आप लिख जाती है, और पत्र भेजने को तैयार है।
मंदिर की घंटी से स्नान शुरू होता है, और हर नदी का अपना बहता जल साथ बजता है। संकल्प का हर सेकंड आपका अंगूठा महसूस करता है।
प्रवाह गंगा का उस दिन का प्रकाशित आँकड़ा है, Copernicus GloFAS मॉडल से, घाट के ग्रिड सेल पर, सीधे शब्दों में: बहुत कम से बहुत ज़्यादा तक।

छह पवित्र जल
हर की पौड़ी, हरिद्वार पर गंगा। प्रयागराज में त्रिवेणी संगम। विश्राम घाट, मथुरा पर यमुना। रामकुंड, नासिक पर गोदावरी। रामघाट, उज्जैन पर शिप्रा। तलकावेरी पर कावेरी। हर जल का आज का प्रवाह, सूर्योदय, अगला पर्व और उसकी परंपराएँ।

मुफ़्त, पूरे परिवार के लिए
Snanify मुफ़्त है: न साइन-अप, न विज्ञापन। ऐप खोलने के कुछ ही मिनट बाद आपका पहला स्नान शुरू होता है। आपके नाम, आपका संकल्प और आपकी तस्वीर आपके फ़ोन में रहते हैं। नए फ़ोन पर अपनी सुबहें चाहिए, तो Apple, Google या ईमेल से साइन इन कीजिए। दिन या रात, जैसा आपको पसंद।

हिंदी और अंग्रेज़ी में।
```

### What's New, version 1.1.3

```
अपने शहर से दूर हैं? हर समय आपके शहर की घड़ी पर रहता है। स्नान टैब यह बताता है, और एक बटन से शहर बदल जाता है।

अगले 60 दिनों में हर पर्व एक बार: वैकुंठ एकादशी, मकर संक्रांति।

हिंदी शीर्षक हर मात्रा के साथ पूरे दिखते हैं, हर अक्षर-आकार पर।

बड़े अक्षर हर स्क्रीन पर ठीक बैठते हैं, सबसे छोटे फ़ोन पर भी।
```

### What's New, version 1.1.2

```
पहली स्क्रीन अब एक नज़र में: नदी, आज का पंचांग, और स्नान शुरू करने का एक बटन।

हर स्क्रीन पर सीधे शब्द, ताकि आगे क्या करना है, हमेशा पता रहे।

नदी सीधे शब्दों में, बहुत कम से बहुत ज़्यादा तक, और साल के इस समय से उसकी तुलना।

हर समय 12 घंटे की घड़ी में: सुबह 5:21।

पत्र में बदलाव कीजिए, आज का संकल्प पत्र भी बदल जाता है। साझा करने पर संदेश WhatsApp तक साथ जाता है।

नए फ़ोन पर अपनी सुबहें रखने के लिए Apple, Google या ईमेल से साइन इन कीजिए।
```

### What's New, version 1.1.0

```
आज का पंचांग, पहली स्क्रीन पर: तिथि, नक्षत्र, सूर्योदय, चंद्रमा और ब्रह्म मुहूर्त, आपके अपने शहर के लिए, अगले सात दिनों के साथ।

दिन का पंचांग एक बार दबाकर परिवार को भेजिए।

लगातार कितनी सुबह, आपका सप्ताह और आपका महीना, एक नज़र में।

मंदिर की घंटी आपके स्नान का आरंभ करती है, संकल्प पर बजती है और तीन मिनट पूरे करती है।

स्नान के साथ बहते जल की ध्वनि चलती है, और संकल्प का हर सेकंड आपके अंगूठे को महसूस होता है।

रिमाइंडर दिन की तिथि बताते हैं, और आपके चुने पर्व से एक शाम पहले भी आते हैं।

दिन या रात: सेटिंग्स में चुनिए।
```

### What's New, version 1.0

```
Snanify आ गया। आपका गंगा स्नान, घर से: नदी के साथ तीन मिनट, आपका संकल्प, और परिवार के लिए संकल्प पत्र।
```

---

## Screenshots

Ten slots; the first three show in search results, so they carry the sale on their own. Each
is a drawn showcase panel: one highlight of the app, in the app's own kit (the gauge, the
press, the seal, the river), set large enough to read at search-result size, under one
capitals headline on a full-bleed colour of the palette. Every figure on them is real:
today's feed for the six waters (`screens/feed.json`, 3 December 2026, with the Ganga at
269 m³/s, very high, higher than on 90% of days this time of year), the specimen Sankalp Patra from `ads/out/`,
and the app's own words for the reminders and the sitting. 1320 x 2868, the 6.9 inch size;
App Store Connect scales them for the smaller iPhones. `node apps/mobile/store/screens/compose.mjs`
writes them to `screens/out/{en,hi}/`. Refresh `feed.json` from `/api/app/v1/rivers` before
a re-render so the figures stay current.

| # | Ground | English | Hindi | Panel |
| --- | --- | --- | --- | --- |
| 1 | Marigold, the stripes | YOUR GANGA SNAN. FROM HOME. | आपका गंगा स्नान। घर से। | The 200,000+ snans seal, today's Ganga card, Begin your snan, the river |
| 2 | Teal | THE REAL GANGA, TODAY. | असली गंगा, आज। | The gauge, large: very high, 269 m³/s, higher than on 90% of days |
| 3 | Sindoor | SEND THE GANGA HOME. | गंगा को घर भेजिए। | The Sankalp Patra and Share now |
| 4 | Ink | BREATHE WITH THE RIVER. | नदी के साथ साँस। | 4 in, 6 out, over the river |
| 5 | Marigold | YOUR SANKALP, IN YOUR WORDS. | आपका संकल्प, आपके शब्दों में। | The sankalp and the hold, half filled |
| 6 | Teal | BRAHMA MUHURAT, TO THE MINUTE. | ब्रह्म मुहूर्त, मिनट तक। | The reminder and the four reminder switches |
| 7 | Sindoor | SIX SACRED WATERS. | छह पवित्र जल। | The six ghats with today's band each |
| 8 | Ink | ONE MINUTE OF STILLNESS. | एक मिनट का मौन। | The near-black stillness over the night river |
| 9 | Marigold | EVERY MORNING, COUNTED. | हर सुबह, गिनी हुई। | The morning seal and the register |
| 10 | Sindoor | FREE. NO SIGN-UP. | मुफ़्त। साइन-अप नहीं। | The free seal and four ticks |

**The app preview video** (up to three per locale, 15 to 30 seconds, autoplays muted in
search): the LinkedIn launch cut in `ads/launch/` is the base, re-cut to 9:19.5 at 886 x
1920 with the captions above. It must show only footage from the app, so it waits for a
screen recording from a real iPhone.

## Beyond the listing: what else Apple surfaces

- **In-app events.** Each one gets its own card in search and on the Today tab, and is
  indexed by its name. One per occasion, made about two weeks ahead, dated from the app's
  own Muhurat tab: *Makar Sankranti snan* (the Sankranti of January), *Ekadashi with the
  Ganga*, *Purnima at the Sangam*. Card copy: name 30, short description 50, long 120.
  Example, English: name `Makar Sankranti Snan`, short `Sit with the Ganga at Brahma muhurat`,
  long `The sun enters Makara. Your Brahma muhurat for your own city is in the app. Make your sankalp and send the family their Patra.`
- **Custom product pages.** Up to 35 versions of the page, each with its own screenshots and
  promotional text and its own URL. One for the Meta ads in English, one in Hindi, one for
  the Kartik and Kumbh campaigns: the ad's promise lands on the same promise.
- **Product page optimisation.** A/B test the first screenshot (marigold against teal) and the
  icon, up to three treatments at once, from the day the app has traffic.
- **Ratings.** Ask once, with `StoreReview`, on the third completed morning, after the share
  sheet closes: the most satisfied moment the app has.
