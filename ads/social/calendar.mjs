/* The Facebook calendar, 17 October to 15 November 2026: one post a day on
   the Snanify Page, each with its card, its words and its link. The cards
   follow the brand kit (brand/README.md; DESIGNSYSTEM.md is canonical):
   PLAIN marigold is the default, calendar art is for festival days, the
   signboard for a few loud days, the matchbox for the eleven-morning pack
   only.

   Every date and hour below comes from the site's own engine, computed on 16
   October 2026: the occasions from resolveOccasion() in src/lib/occasions.ts,
   the hours from cityDay() in src/lib/city-day.ts and astronomy-engine at
   the ghats' coordinates (ads/social/_sky.json holds the run). The stories
   come from src/content/rivers.ts and src/content/data/muhurat.json. Live
   river figures stay out: they change each morning, and the post sends the
   reader to read today's.

   The voice (brand/README.md): lead with the verb, second person, short,
   numbers as digits, the river's name in sindoor (*starred* on the card).
   Under CLAUDE.md's two rules: no rite claimed, no outcome promised, no
   negative constructions, no em dashes, nothing that tells readers who they
   are, nothing that asks for likes or shares. Every post ends on the snan. */

export const LINK = (path, date) =>
  `https://www.snanify.com${path}?utm_source=facebook&utm_medium=organic&utm_campaign=daily&utm_content=${date}`;

/* Facebook gives the Page 2 link posts a month for free, and a third stalls
   on a Meta One dialog (found 18 October 2026). So the post carries no URL:
   its last line turns from a colon into a full stop, and it ends on the
   Page's Sign up button, which links to /begin. The card shows snanify.com.
   LINK stays for the record of where each post points. */
const SIGN_UP = { en: "Tap Sign up on the Page.", hi: "पेज पर Sign up दबाइए।" };
export const caption = (post) => {
  const text = post.text.trim().replace(/:$/, post.lang === "hi" ? "।" : ".");
  return `${text}\n${SIGN_UP[post.lang]}`;
};

const PRICE = "Eleven mornings for $11, £11 or €11.";
const OFFER = "Eleven mornings for eleven.";
const PATRA = "brand/examples/patra.png";

export const POSTS = [
  /* ---------------------------------------------------------------- week 1 */
  {
    date: "2026-10-17", day: "Sat", lang: "en", style: "calendar", motion: true,
    theme: "Date: Kaveri Sankramana, the sun entered Tula at 19:58 IST (posted on 18 Oct, after the 17th's run missed it)",
    cta: "front", path: "/rivers/kaveri-talakaveri",
    card: {
      style: "calendar", scene: "spring", dur: 7, kick: "Saturday 17 October",
      title: "Kaveri Sankramana", sub: "The Kaveri rises at its source",
      rows: [["The sun entered Tula", "19:58 IST"], ["In London", "15:28"], ["In New York", "10:28"]],
      cta: "Sit with the Kaveri",
    },
    text: `
Yesterday at 19:58 IST the sun entered Tula, and Talakaveri kept the one great day of its year.

On Brahmagiri in Kodagu, the spring that starts the Kaveri is held to well up in its tank at that moment: the theerthodbhava. Families of Kodagu fix their year on it.

The Kaveri's own season runs on through the weeks after. Sit with it for 3 minutes: today's flow, a breath with the river, your own sankalp.

Sit with the Kaveri today:`,
  },
  {
    date: "2026-10-18", day: "Sun", lang: "en", style: "plain", motion: false, posted: true,
    theme: "Practice: the sankalp, with the three example sankalps from setup (went out 18 Oct in the first design)",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "Sunday 18 October",
      head: "Say it in|*your own*|words.", sub: "1 sankalp. Held under your thumb for 11 seconds.",
      offer: OFFER, cta: "Write yours",
    },
    text: `
Every snan holds a sankalp: one intention, in your own words.

Write it once, when you set up. Each morning it comes back to you. Hold it under your thumb for 11 seconds while the ink fills. Then 1 minute of stillness.

Take one of these as it is, or write your own:
For my mother, every morning this month.
For the family, near and far, and a steady mind.
For my father, who first took me to the river.

Write yours and sit this morning:`,
  },
  {
    date: "2026-10-19", day: "Mon", lang: "en", style: "plain", motion: true,
    theme: "River: the Ganga's daily figure, ranked against every day since 1997",
    cta: "soft", path: "/live",
    card: {
      style: "plain", when: "Monday 19 October",
      head: "Read the|*Ganga*|this morning.", sub: "1 number a day. Ranked against every day since 1997.",
      seal: { a: "29", b: "years of river" }, sealRoom: 250,
      cta: "See today's Ganga",
    },
    text: `
Read the Ganga this morning. Har Ki Pauri gets 1 number each day: its flow today, in cubic metres a second.

Snanify ranks that number against every day in the same week of the year since 1997. One glance shows where this morning stands in 29 years of the river: running full, running low, or about as usual for this time of year.

Read it at dawn. Then breathe with it.

See today's Ganga and sit with it:`,
  },
  {
    date: "2026-10-20", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Panchang: Brahma muhurat tomorrow in five diaspora cities",
    cta: "soft", path: "/panchang",
    card: {
      style: "plain", when: "Tuesday 20 October",
      head: "Brahma muhurat.|*Tomorrow.*", sub: "Wednesday 21 October. The hour before dawn.",
      rows: [["New York", "05:28 to 06:21"], ["Toronto", "05:53 to 06:46"], ["Houston", "05:45 to 06:36"], ["London", "05:45 to 06:40"], ["Dubai", "04:39 to 05:29"]],
      cta: "Find your city",
    },
    text: `
Set your alarm for Brahma muhurat: the hour before dawn, kept by tradition for prayer, study and the morning snan. It opens about 96 minutes before sunrise and closes about 48 minutes before it.

Tomorrow, Wednesday 21 October:
New York, 05:28 to 06:21
Toronto, 05:53 to 06:46
Houston, 05:45 to 06:36
London, 05:45 to 06:40
Dubai, 04:39 to 05:29

Wake inside the window. Open Snanify. Give the river 3 minutes.`,
  },
  {
    date: "2026-10-21", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Date: Ashwin Shukla Ekadashi falls on 21 Oct in the Americas, 22 Oct in London, the Gulf and India",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Wednesday 21 October",
      head: "Ekadashi.|*2 dates.*", sub: "Keep it by your own sunrise.",
      rows: [["New York, Toronto, Houston", "Wed 21 Oct"], ["London, Dubai, Singapore", "Thu 22 Oct"], ["India", "Thu 22 Oct"]],
      cta: "Sit this morning",
    },
    text: `
Keep Ekadashi by your own sunrise. This week it falls on 2 dates, and both are right.

A tithi belongs to the day it is running at sunrise where you are. In New York, Toronto and Houston that day is today, Wednesday 21 October. In London, Dubai, Singapore and India it is Thursday 22 October.

This is the Ekadashi of the bright half of Ashwin, kept by many as Papankusha Ekadashi. A morning snan is a customary part of the day. Keep yours with the river.

Sit with the river on your Ekadashi:`,
  },
  {
    date: "2026-10-22", day: "Thu", lang: "en", style: "plain", motion: true,
    theme: "Ghat: the Godavari at Ram Kund, Nashik, and its older name Gautami",
    cta: "soft", path: "/rivers/godavari-nashik",
    card: {
      style: "plain", when: "Ram Kund, Nashik",
      head: "The *Godavari*.|A sage|brought it down.", sub: "Its older name is Gautami.",
      cta: "Sit with the Godavari",
    },
    text: `
Meet the Godavari by its older name: Gautami. The sage Gautama brought the river down from Brahmagiri, above Trimbakeshwar, through Shiva's intercession. When the river is invoked, Gautami is still the name people use.

A few tens of kilometres on, it reaches Ram Kund in Panchavati, Nashik. Tradition holds that Rama and Sita bathed here, and that Rama performed his father Dasharatha's shraddha at this kund.

From there the Godavari crosses the whole peninsula to the Bay of Bengal: the longest river of southern India.

Sit with the Godavari this morning:`,
  },
  {
    date: "2026-10-23", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: Send the Ganga home, the Sankalp Patra beside the headline",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Friday 23 October", sheet: PATRA,
      head: "Send the|*Ganga*|home.", sub: "Your family's names, at the river.",
      offer: OFFER, cta: "Start now",
    },
    text: `
Send the Ganga home. Every morning you sit, the press pulls a Sankalp Patra for you.

It carries up to 5 family names, the water you sat with, how the river runs that day, the tithi, the distance to the ghat, and the hour in your city and in IST. One prayer, chosen by you. A portrait, if you add one.

The share sheet opens with the Patra attached. Send it to the family group before the chai is ready.

${PRICE} Start this morning:`,
  },
  /* ---------------------------------------------------------------- week 2 */
  {
    date: "2026-10-24", day: "Sat", lang: "hi", style: "calendar", motion: false,
    theme: "Hindi: Kartik snan begins Tuesday 27 October",
    cta: "front", path: "/hi",
    card: {
      style: "calendar", scene: "dawn", kick: "संवत् २०८३",
      title: "कार्तिक स्नान", sub: "२७ अक्टूबर से २४ नवंबर",
      line: "२९ सुबहें। हर सुबह ३ मिनट, गंगा के साथ।",
      cta: "आज ही शुरू कीजिए",
    },
    text: `
कार्तिक स्नान मंगलवार, २७ अक्टूबर से शुरू होता है और कार्तिक पूर्णिमा, २४ नवंबर तक चलता है।

परंपरा पूरे कार्तिक को एक ऋतु की तरह रखती है: भोर से पहले स्नान, शाम को दीप, और हल्का भोजन। बहुत से लोग पहला दिन, आख़िरी दिन और बीच में जितने हो सकें उतने दिन रखते हैं।

इस कार्तिक हर सुबह ३ मिनट गंगा के साथ बैठिए: हर की पौड़ी पर आज का प्रवाह, नदी के साथ साँस, आपका अपना संकल्प। फिर परिवार के नामों वाला संकल्प पत्र, सीधे WhatsApp पर।

अपनी पहली सुबह आज ही तैयार कीजिए:`,
  },
  {
    date: "2026-10-25", day: "Sun", lang: "en", style: "calendar", motion: true,
    theme: "Date: Sharad Purnima tonight, the bathing morning after",
    cta: "front", path: "/rivers/yamuna-mathura",
    card: {
      style: "calendar", scene: "moon", dur: 7, kick: "Sunday 25 October",
      title: "Sharad Purnima", sub: "Tonight, the full moon",
      line: "Kheer under the moon. Sit with the Yamuna at dawn.",
      cta: "Sit with the Yamuna",
    },
    text: `
Set out the kheer tonight. It is Sharad Purnima, the first clear full moon after the rains.

Kojagara means "who is awake?": tradition holds that Lakshmi walks the earth tonight, asking it. In Braj it is the night of the raas, and the Yamuna is the river of that night.

The morning after is a bathing morning. Kartik snan begins the day after that.

Set up your snan today. Sit with the Yamuna at dawn:`,
  },
  {
    date: "2026-10-26", day: "Mon", lang: "en", style: "signboard", motion: true,
    theme: "Date: Kartik snan starts tomorrow, 29 mornings",
    cta: "front", path: "/",
    card: {
      style: "signboard", when: "Monday 26 October",
      top: "Kartik", bottom: "tomorrow", seal: { a: "29", b: "mornings" },
      sub: "Tuesday 27 October to Kartik Purnima, 24 November.",
      rows: [["New York", "05:33"], ["London", "04:52"], ["Har Ki Pauri", "06:27 IST"]],
      offer: OFFER, cta: "Start now",
    },
    text: `
Start today, and your first Kartik morning is ready when you wake. Kartik snan begins tomorrow, Tuesday 27 October, and runs 29 mornings to Kartik Purnima on 24 November.

Setup takes about 2 minutes: your river, your family's names, your prayer, your sankalp, your hour.

Tomorrow, Brahma muhurat opens at 05:33 in New York and at 04:52 in London. The sun rises over Har Ki Pauri at 06:27 IST.

${PRICE} Start now:`,
  },
  {
    date: "2026-10-27", day: "Tue", lang: "en", style: "calendar", motion: true,
    theme: "Date: Kartik snan, day 1",
    cta: "front", path: "/",
    card: {
      style: "calendar", scene: "dawn", dur: 7, kick: "Tuesday 27 October",
      title: "Kartik snan", sub: "Day 1 of 29. Today.",
      rows: [["Sunrise, Har Ki Pauri", "06:27 IST"], ["Brahma muhurat, New York", "05:33 to 06:27"], ["Brahma muhurat, London", "04:52 to 05:48"]],
      cta: "Do your first snan",
    },
    text: `
Do your first Kartik snan today!

For 29 mornings, to the full moon of 24 November, Har Ki Pauri keeps the month as a daily discipline: the river before dawn, lamps in the evening, a lighter table.

Keep it with the Ganga from wherever you wake. 3 minutes: today's flow at Har Ki Pauri, a breath with the river, your sankalp. Then the family gets a Sankalp Patra with their names on it.

Sit your first Kartik morning now:`,
  },
  {
    date: "2026-10-28", day: "Wed", lang: "en", style: "plain", motion: true,
    theme: "Ghat: the Triveni Sangam, two rivers seen and a third held in faith",
    cta: "soft", path: "/rivers/triveni-prayagraj",
    card: {
      style: "plain", when: "Kartik, day 2",
      head: "2 rivers|you can see.|*1 in faith.*", sub: "The Triveni Sangam, Prayagraj.",
      cta: "Sit at the Sangam",
    },
    text: `
Look for the line at Prayagraj. The Ganga arrives from the north and the Yamuna from the west, and for a stretch they run side by side: the Yamuna darker and slower, the Ganga paler and quicker.

Tradition holds that the Sarasvati joins them here, unseen. The 3 give the place its name: Triveni, 3 braids. Prayag means the place of sacrifice, and the city is called Tirtharaj, the king of tirthas.

Kartik bathing at the Sangam runs the full month.

Sit at the Sangam this morning:`,
  },
  {
    date: "2026-10-29", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Kartik custom: deep daan, the lamp at dusk",
    cta: "soft", path: "/",
    card: {
      style: "plain", when: "Kartik, day 3",
      head: "Dawn for|the *river*.|Dusk for|the lamp.", sub: "Deep daan: a lamp on a leaf, set on the water.",
      cta: "Sit with the Ganga",
    },
    text: `
Keep both hours of Kartik. Dawn is for the snan. Dusk is for the lamp.

Deep daan is the simplest of the evening customs: a lamp on a leaf, lit and set on the water from the step. Through the month, households light lamps at the door, by the tulsi and on the river.

Sit with the river at dawn. Light 1 lamp at dusk, at your own door. 2 small acts, 1 day kept.

Your Kartik morning, 3 minutes:`,
  },
  {
    date: "2026-10-30", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: what the sheet carries, line by line",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Friday 30 October",
      head: "Your *Sankalp*|*Patra*.",
      rows: [["Names", "up to 5"], ["The river", "1 of 6"], ["Today's flow", "and how it runs"], ["The tithi", "that morning"], ["The distance", "to the ghat"], ["The hour", "yours and IST"]],
      offer: OFFER, cta: "Make yours",
    },
    text: `
Make your first Sankalp Patra this morning. Here is what it carries.

Up to 5 names from your family. The river you sat with, 1 of 6. That morning's flow and how it runs for this time of year. The tithi. The distance from your home to the ghat. The hour, in your city and in IST. 1 prayer you chose. Your portrait, if you add one. And an engraving drawn from that day's flow, so every morning's sheet carries its own water.

1 Patra for every morning you sit. 11 mornings, 11 sheets for the family group.

Make yours this morning:`,
  },
  /* ---------------------------------------------------------------- week 3 */
  {
    date: "2026-10-31", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: the Shipra at Ram Ghat, Ujjain, the city that reckons time",
    cta: "soft", path: "/hi/rivers/shipra-ujjain",
    card: {
      style: "plain", when: "रामघाट, उज्जैन",
      head: "*शिप्रा*।|जहाँ काल|गिना जाता है।", sub: "महाकाल की नगरी। कार्तिक का ५वाँ दिन।",
      seal: { a: "०°", b: "देशांतर, यहीं से" }, sealRoom: 250,
      cta: "शिप्रा के साथ बैठिए",
    },
    text: `
उज्जैन अवंतिका है, सात मोक्षपुरियों में से एक। यहाँ के अधिष्ठाता महाकाल हैं, स्वयं काल के रूप में शिव, और महाकालेश्वर ज्योतिर्लिंग रामघाट से थोड़ी ही दूरी पर है।

यह नगर काल पर एक और दावा रखता है। प्राचीन भारतीय ज्योतिष में शून्य देशांतर उज्जैन से होकर गिना जाता था। अठारहवीं सदी में बनी वेधशाला आज भी खड़ी है, और आज भी सूर्य को पढ़ती है।

रामघाट शिप्रा का सबसे पुराना स्नान घाट है, और सिंहस्थ इसी पर केंद्रित होता है।

आज सुबह शिप्रा के साथ ३ मिनट बैठिए:`,
  },
  {
    date: "2026-11-01", day: "Sun", lang: "en", style: "plain", motion: true,
    theme: "Practice: the breath, 4 in and 6 out; US and Canadian clocks went back",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", dur: 21, when: "Sunday 1 November",
      head: "Breathe with|the *Ganga*.", breath: { in: "Breathe in", out: "Breathe out" },
      cta: "Breathe with the Ganga",
    },
    text: `
Breathe with the river. 45 seconds of every snan belong to the breath.

The water on your screen rises for 4 seconds and falls for 6, at the river's own amplitude that morning. Breathe in as it rises. Breathe out as it falls. 4 and a half breaths, at the river's pace.

Clocks went back last night in the US and Canada. Tomorrow, Brahma muhurat opens at 04:38 in New York and at 05:04 in Toronto.

Breathe with the Ganga this morning:`,
  },
  {
    date: "2026-11-02", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "River: the Kaveri's three names, Lopamudra, Ponni, Kaveri (Kartik day 7)",
    cta: "soft", path: "/rivers/kaveri-talakaveri",
    card: {
      style: "plain", when: "Kartik, day 7",
      head: "Lopamudra.|Ponni.|*Kaveri.*", sub: "3 names. 1 river. It goes underground, and rises again.",
      cta: "Sit with the Kaveri",
    },
    text: `
Know the Kaveri by all 3 of its names.

In its own literature it is Lopamudra, wife of the sage Agastya, released from his kamandalu to become the river. In Tamil country it is Ponni, and the delta it makes is most of what that name means to the families who farm it.

At Talakaveri it rises from a spring on Brahmagiri, goes underground almost at once, and comes up again at Bhagamandala, where it meets the Kannike and the Sujyoti.

Day 7 of Kartik. Sit with the Kaveri this morning:`,
  },
  {
    date: "2026-11-03", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Panchang: Toronto and Har Ki Pauri, same morning, two clocks",
    cta: "soft", path: "/panchang/toronto",
    card: {
      style: "plain", when: "Kartik, day 8",
      head: "2 clocks.|*1 morning.*", sub: "Wednesday 4 November.",
      rows: [["Toronto", "05:06 to 06:01"], ["Har Ki Pauri then", "15:36 IST"], ["Har Ki Pauri", "04:48 to 05:40 IST"]],
      cta: "Find your hour",
    },
    text: `
Read the same morning on 2 clocks.

Tomorrow, Wednesday 4 November, Brahma muhurat opens in Toronto at 05:06. At that moment it is 15:36 at Har Ki Pauri, and the river has run in daylight for 9 hours.

The Ganga keeps its day. You keep yours: the river's figure for today, read in your own hour, with the time in Toronto and in IST side by side on your Sankalp Patra.

Find your city's hours, then sit:`,
  },
  {
    date: "2026-11-04", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Date: Rama Ekadashi, 4 Nov in the Americas and London, 5 Nov in the Gulf and India; Diwali in 4 days",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Wednesday 4 November",
      head: "Rama|*Ekadashi*", sub: "The last Ekadashi before Diwali.",
      seal: { a: "4", b: "days to Diwali" }, sealRoom: 250,
      rows: [["New York, Toronto, London", "Today"], ["Dubai, Singapore, India", "Thu 5 Nov"]],
      cta: "Sit this morning",
    },
    text: `
Keep Rama Ekadashi, the last Ekadashi before Diwali. By your own sunrise it falls today in New York, Toronto, Houston and London. In Dubai, Singapore, Sydney and India it falls tomorrow, Thursday 5 November.

Ekadashi is first a fast kept at home, with its own rules for what is eaten and when the fast is broken. A morning snan is a customary part of the day.

Keep yours with the river. 3 minutes, then the day is yours.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-05", day: "Thu", lang: "en", style: "calendar", motion: true,
    theme: "Calendar: Diwali week as the panchang sets it in India",
    cta: "front", path: "/muhurat",
    card: {
      style: "calendar", scene: "newmoon", dur: 7, kick: "Thursday 5 November",
      title: "Diwali week", sub: "The dates, as kept in India",
      rows: [["Naraka Chaturdashi, before sunrise", "Sun 8 Nov"], ["Lakshmi puja, at dusk", "Sun 8 Nov"], ["Somvati Amavasya, at dawn", "Mon 9 Nov"], ["Yam Dwitiya, Bhai Dooj", "Wed 11 Nov"]],
      cta: "Plan your mornings",
    },
    text: `
Plan Diwali week. Here it is as the panchang sets it in India:

Sunday 8 November, before sunrise: Naraka Chaturdashi, the abhyanga snan, oil and then water.
Sunday 8 November, at dusk: Lakshmi puja, as the new moon holds.
Monday 9 November, at dawn: Somvati Amavasya, the Diwali new moon on a Monday, the fullest morning Har Ki Pauri gets outside a Kumbh.
Wednesday 11 November: Yam Dwitiya, Bhai Dooj, at the Yamuna in Mathura.

3 of those are mornings at the water. Keep each one with the river, 3 minutes at a time.

Set up your mornings today:`,
  },
  {
    date: "2026-11-06", day: "Fri", lang: "en", style: "plain", motion: true,
    theme: "Patra: Send Diwali home, three sheets in one week",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Diwali week", sheet: PATRA,
      head: "Send|*Diwali*|home.", sub: "3 mornings this week. 3 sheets for the family.",
      offer: OFFER, cta: "Start now",
    },
    text: `
Send the family a morning with the river this Diwali.

Sit 3 minutes with the Ganga, and the press pulls a Sankalp Patra with up to 5 family names on it, today's flow at Har Ki Pauri, the tithi, and the hour in your city and in IST. It opens straight into WhatsApp.

Sit on Naraka Chaturdashi. Sit on Somvati Amavasya. Sit on Yam Dwitiya. 3 sheets for the family group in 1 week.

${PRICE} Start this morning:`,
  },
  /* ---------------------------------------------------------------- week 4 */
  {
    date: "2026-11-07", day: "Sat", lang: "hi", style: "calendar", motion: false,
    theme: "Hindi: Naraka Chaturdashi tomorrow, the abhyanga snan before sunrise",
    cta: "front", path: "/hi",
    card: {
      style: "calendar", scene: "newmoon", kick: "शनिवार ७ नवंबर",
      title: "नरक चतुर्दशी", sub: "कल, सूर्योदय से पहले",
      line: "परंपरा मानती है: इस घड़ी का स्नान, जल जहाँ से भी आए, गंगा स्नान है।",
      cta: "कल भोर गंगा के साथ",
    },
    text: `
कल, रविवार ८ नवंबर, नरक चतुर्दशी है: दीपावली की अमावस्या से पहले की तिथि, जिसे छोटी दिवाली भी कहते हैं।

वर्ष का यही एक दिन है जब स्नान स्वयं अनुष्ठान है: अभ्यंग स्नान, पहले तेल, फिर जल, सूर्योदय से पहले, जब चंद्रमा अभी आकाश में हो। परंपरा मानती है कि इस घड़ी का स्नान, जल जहाँ से भी आए, गंगा स्नान है।

स्नान के बाद ३ मिनट गंगा के साथ बैठिए, फिर परिवार को संकल्प पत्र भेजिए। उसी शाम लक्ष्मी पूजा है।

अपनी सुबह आज ही तैयार कीजिए:`,
  },
  {
    date: "2026-11-08", day: "Sun", lang: "en", style: "signboard", motion: true,
    theme: "Date: Naraka Chaturdashi this morning, Lakshmi puja tonight (Kartik day 13)",
    cta: "front", path: "/",
    card: {
      style: "signboard", when: "Sunday 8 November",
      top: "Diwali", bottom: "tonight", seal: { a: "13", b: "of 29 Kartik mornings" },
      sub: "Abhyanga snan at dawn. Lakshmi puja at dusk.",
      rows: [["Har Ki Pauri", "06:36 IST"], ["New York", "06:34"], ["London", "07:06"]],
      cta: "Sit before the lamps",
    },
    text: `
Shubh Deepavali.

This morning is Naraka Chaturdashi, the abhyanga snan before sunrise. This evening is Lakshmi puja, as the new moon holds at dusk. Tomorrow at dawn the same new moon gives Har Ki Pauri its Somvati Amavasya.

Give the river 3 minutes before the house fills. Sit with the Ganga, hold your sankalp, and send the family a Sankalp Patra with their names on it before the first lamp is lit.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-09", day: "Mon", lang: "en", style: "calendar", motion: true,
    theme: "Date: Somvati Amavasya, the Diwali new moon on a Monday (Kartik day 14)",
    cta: "front", path: "/muhurat/somvati-amavasya-2026",
    card: {
      style: "calendar", scene: "newmoon", dur: 7, kick: "Monday 9 November",
      title: "Somvati Amavasya", sub: "The Diwali new moon, on a Monday",
      rows: [["Sunrise, Har Ki Pauri", "06:37 IST"], ["Brahma muhurat there", "04:51 to 05:44 IST"]],
      cta: "Sit with the Ganga",
    },
    text: `
Sit with the Ganga on Somvati Amavasya. A new moon on a Monday carries that name, and this one is the Diwali new moon.

At Haridwar it is the greatest of the amavasya bathing days. Har Ki Pauri on a Somvati morning is the fullest the ghat gets outside a Kumbh. The sun rose over the steps today at 06:37 IST.

Amavasya is also the day tradition gives to the departed of one's line. Name them in your sankalp this morning.

Day 14 of Kartik. Sit with the Ganga now:`,
  },
  {
    date: "2026-11-10", day: "Tue", lang: "en", style: "plain", motion: true,
    theme: "Ghat: the Yamuna at Vishram Ghat, Yam Dwitiya tomorrow",
    cta: "front", path: "/rivers/yamuna-mathura",
    card: {
      style: "plain", when: "Vishram Ghat, Mathura",
      head: "*Yamuna*.|Tomorrow,|Yam Dwitiya.", sub: "Brother and sister. 1 river. 1 morning.",
      cta: "Sit with the Yamuna",
    },
    text: `
Put your brother's or sister's name on tomorrow's Patra. Wednesday 11 November is Yam Dwitiya, the day much of India keeps as Bhai Dooj.

The Yamuna is the daughter of Surya and the sister of Yama. The story is of Yamuna receiving her brother at her house. At Vishram Ghat in Mathura, brothers and sisters step into the Yamuna together, and the crowd that morning is the ghat's largest of the year.

It is a day built around a sibling, and a family spread across 3 countries can keep it on the same morning.

Set it up today, and sit with the Yamuna tomorrow:`,
  },
  {
    date: "2026-11-11", day: "Wed", lang: "en", style: "signboard", motion: false,
    theme: "Date: Yam Dwitiya, Bhai Dooj, at the Yamuna in Mathura",
    cta: "front", path: "/",
    card: {
      style: "signboard", when: "Wednesday 11 November",
      top: "Bhai", bottom: "Dooj", seal: { a: "2", b: "names, 1 sheet" },
      box: { h: "Yam Dwitiya at the *Yamuna*.", p: "Put both your names on the Sankalp Patra. Send it before breakfast." },
      cta: "Sit with the Yamuna",
    },
    text: `
Today is Yam Dwitiya, Bhai Dooj.

At Vishram Ghat, brothers and sisters step into the Yamuna together. Siblings today live in different cities and different time zones. The river is the same for both of you.

Sit 3 minutes with the Yamuna, put both your names on the Sankalp Patra, and send it to your brother or sister before breakfast.

Sit with the Yamuna this morning:`,
  },
  {
    date: "2026-11-12", day: "Thu", lang: "en", style: "calendar", motion: false,
    theme: "Calendar: Chhath, the four days (Kartik day 17)",
    cta: "front", path: "/muhurat/chhath-2026",
    card: {
      style: "calendar", scene: "sunset", kick: "Thursday 12 November",
      title: "Chhath", sub: "4 days at the water, from tomorrow",
      rows: [["Nahay Khay", "Fri 13 Nov"], ["Kharna", "Sat 14 Nov"], ["Sandhya arghya, at sunset", "Sun 15 Nov"], ["Usha arghya, at sunrise", "Mon 16 Nov"]],
      cta: "Sit with the Ganga",
    },
    text: `
Get ready for Chhath. It begins tomorrow.

It is the one great festival kept standing in the water: an offering to the setting sun on the evening of Shashthi, a night of vigil, and an offering to the rising sun the next morning.

Nahay Khay, Friday 13 November. Kharna, Saturday 14. Sandhya arghya at sunset, Sunday 15. Usha arghya at sunrise, Monday 16.

Day 17 of Kartik. Keep the 4 mornings with the river:`,
  },
  {
    date: "2026-11-13", day: "Fri", lang: "en", style: "matchbox", motion: false,
    theme: "Price: 12 Kartik mornings left, eleven mornings for eleven",
    cta: "front", path: "/",
    card: {
      style: "matchbox", when: "Kartik, day 18",
      name: "Eleven mornings", tagline: "$11, £11 or €11",
      head: "*12* Kartik|mornings left.", seal: { a: "11", b: "for 11" },
      cta: "Start now",
    },
    text: `
Start today: 12 mornings of Kartik are left, to Kartik Purnima on Tuesday 24 November.

${PRICE} Start this morning and your 11th morning lands the day before the full moon. Add 1 more, and you close the month on Kartik Purnima itself.

Every morning gives the family a Sankalp Patra with their names on it.

Start this morning:`,
  },
  {
    date: "2026-11-14", day: "Sat", lang: "hi", style: "calendar", motion: true,
    theme: "Hindi: Chhath tomorrow, the evening and the dawn arghya",
    cta: "front", path: "/hi/muhurat/chhath-2026",
    card: {
      style: "calendar", scene: "sunset", dur: 7, kick: "शनिवार १४ नवंबर",
      title: "छठ पूजा", sub: "डूबते और उगते सूर्य को अर्घ्य",
      rows: [["संध्या अर्घ्य", "रवि १५ नवंबर"], ["उषा अर्घ्य", "सोम १६ नवंबर"]],
      cta: "छठ की भोर नदी के साथ",
    },
    text: `
कल, रविवार १५ नवंबर, छठ की षष्ठी है।

छठ वह महापर्व है जो जल में खड़े होकर रखा जाता है: षष्ठी की शाम डूबते सूर्य को संध्या अर्घ्य, फिर रात भर जागरण, और सप्तमी की भोर उगते सूर्य को उषा अर्घ्य।

कल सूर्यास्त प्रयागराज में १७:१४ पर है, हर की पौड़ी पर १७:२१ पर।

सोमवार की भोर, उषा अर्घ्य के बाद, ३ मिनट गंगा के साथ बैठिए और परिवार को संकल्प पत्र भेजिए। आज ही तैयार कीजिए:`,
  },
  {
    date: "2026-11-15", day: "Sun", lang: "en", style: "signboard", motion: true,
    theme: "Date: Chhath, the sandhya arghya tonight and the usha arghya at dawn (Kartik day 20)",
    cta: "front", path: "/",
    card: {
      style: "signboard", when: "Sunday 15 November",
      top: "Chhath", bottom: "today", seal: { a: "20", b: "of 29 Kartik mornings" },
      sub: "Arghya at sunset. Arghya again at dawn.",
      rows: [["Sunset, New York", "16:37"], ["Sunset, London", "16:11"], ["Sunrise tomorrow, NY", "06:44"]],
      cta: "Sit with the Ganga",
    },
    text: `
Today is Chhath. This evening, families stand in the water and offer arghya to the setting sun. Tomorrow at dawn they offer it to the rising one.

Sunset today: 16:37 in New York, 16:11 in London. Sunrise tomorrow in New York: 06:44.

Keep the dawn with the river. After the usha arghya, sit 3 minutes with the Ganga and send the family a Sankalp Patra with their names, the tithi and the hour in IST.

Sit with the Ganga this morning, and again at tomorrow's dawn:`,
  },
  {
    date: "2026-11-16", day: "Mon", lang: "en", style: "calendar", motion: false,
    theme: "Date: Chhath, the usha arghya at dawn (Kartik day 21)",
    cta: "front", path: "/",
    card: {
      style: "calendar", scene: "dawn", kick: "Monday 16 November",
      title: "Usha arghya", sub: "Chhath, at the rising sun",
      rows: [["Sunrise, Har Ki Pauri", "06:42 IST"], ["Sunrise, New York", "06:44"], ["Sunrise, London", "07:20"]],
      cta: "Sit with the Ganga",
    },
    text: `
Keep the dawn of Chhath. This morning, on Saptami, families stand in the water and offer the usha arghya to the rising sun, and the 4 days close.

Sunrise today: 06:44 in New York, 07:13 in Toronto, 07:20 in London. At Har Ki Pauri the sun rose at 06:42 IST.

After the arghya, sit 3 minutes with the Ganga. Put the family's names on the Sankalp Patra and send it home before breakfast.

Day 21 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-17", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Date: 1 week to Kartik Purnima, 8 Kartik mornings left (Kartik day 22)",
    cta: "soft", path: "/muhurat/kartik-purnima-2026",
    card: {
      style: "plain", when: "Kartik, day 22",
      head: "8 mornings.|*1 full moon.*", sub: "Kartik Purnima, Tuesday 24 November.",
      cta: "Sit with the Ganga",
    },
    text: `
Count the mornings: 8 are left in Kartik. The month closes 1 week from today, on Kartik Purnima, Tuesday 24 November.

That morning is the last Kartik snan, one of the largest bathing days of the north Indian year. That evening is Dev Deepawali, and the ghats are set with lamps from the water's edge to the top step.

Start today, and 8 mornings take you to the full moon.

Day 22 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-18", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Shipra at Ram Ghat, Ujjain, the city that reads the sun; Kartik Purnima lamps in 6 days (Kartik day 23)",
    cta: "soft", path: "/rivers/shipra-ujjain",
    card: {
      style: "plain", when: "Kartik, day 23",
      head: "The city|that reads|the *sun*.", sub: "The Shipra at Ram Ghat, Ujjain.",
      cta: "Sit at Ram Ghat",
    },
    text: `
Read the sun at Ujjain. The first meridian of classical Indian astronomy was reckoned through the city, and the observatory built here in the eighteenth century still stands. It is still used to read the sun.

Ram Ghat is the oldest of Ujjain's bathing ghats on the Shipra. The Shipra aarti is performed at its steps each evening. On Kartik Purnima, 6 days from today, lamps are set on the river from those steps at dusk.

The Shipra is a small river, fed by the monsoon. It runs in tens of cubic metres a second, and the site ranks it against this same week of every year since 1997.

Day 23 of Kartik. Sit at Ram Ghat this morning:`,
  },
  {
    date: "2026-11-19", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Practice: the stillness, 1 minute of every snan; 6 Kartik mornings left (Kartik day 24)",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "Kartik, day 24",
      head: "1 minute|with the *Ganga*.", sub: "The stillness: 60 seconds of every snan.",
      cta: "Sit with the Ganga",
    },
    text: `
Put the phone down for 1 minute. 60 seconds of every snan belong to the stillness.

The screen goes near black over the night river, with the seconds left in dim ink. It lights again on its own when the minute is over. On a hurried morning, Next leaves it early.

6 Kartik mornings are left, to Kartik Purnima on Tuesday 24 November.

Day 24 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-20", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: 5 Kartik mornings left, 5 sheets to the full moon (Kartik day 25)",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Kartik, day 25",
      head: "5 mornings.|*5 Patras.*", sub: "To Kartik Purnima, Tuesday 24 November.",
      cta: "Make yours",
    },
    text: `
Send the family 5 Kartik mornings. 5 are left, from this morning to Kartik Purnima on Tuesday 24 November.

Every morning you sit, the press pulls a Sankalp Patra: the family's names, one per line, the river, that morning's flow, the tithi, and the hour in your city and in IST. From the second morning, the sheet carries its count.

Sit today, and your 5th sheet lands on the full moon.

Day 25 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-21", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: Har Ki Pauri, Brahmakund at dawn; 4 Kartik mornings left, Dev Deepawali on the full moon (Kartik day 26)",
    cta: "soft", path: "/hi/rivers/ganga-haridwar",
    card: {
      style: "plain", when: "हर की पौड़ी, हरिद्वार",
      head: "४ सुबहें।|*गंगा* के साथ।", sub: "कार्तिक पूर्णिमा तक। कार्तिक का २६वाँ दिन।",
      cta: "गंगा के साथ बैठिए",
    },
    text: `
गिनिए: कार्तिक की ४ सुबहें बाकी हैं, आज से कार्तिक पूर्णिमा, मंगलवार २४ नवंबर तक।

हरिद्वार में गंगा पर्वत छोड़कर मैदान में उतरती हैं। हर की पौड़ी का ब्रह्मकुंड वह कुंड है जहाँ अमृत की एक बूँद गिरी मानी जाती है, और प्रातः की पहली किरण के साथ उसकी सीढ़ियों से स्नान होता है।

कार्तिक पूर्णिमा की संध्या घाटों पर देव दीपावली है: सीढ़ियाँ एक छोर से दूसरे छोर तक दीपों से जगमगाती हैं।

हर सुबह ३ मिनट गंगा के साथ बैठिए: आज का प्रवाह, नदी के साथ एक श्वास, और आपका अपना संकल्प। फिर परिवार को संकल्प पत्र भेजिए।

कार्तिक का २६वाँ दिन। आज सुबह गंगा के साथ बैठिए:`,
  },
  {
    date: "2026-11-22", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Practice: the reading, the first 15 seconds of every snan; 3 Kartik mornings left (Kartik day 27)",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "Kartik, day 27",
      head: "Read the|*Ganga*|first.", sub: "The reading: 15 seconds of every snan.",
      cta: "Sit with the Ganga",
    },
    text: `
Read the river first. The first 15 seconds of every snan belong to the reading.

The screen shows the river's flow today, in cubic metres a second, and where that figure ranks against this same week of every year since 1997. The gauge sits beside the figure, so the rank reads at a glance.

Then the breath, your sankalp, a minute of stillness, and the mark.

3 Kartik mornings are left, to Kartik Purnima on Tuesday 24 November.

Day 27 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-23", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "Date: Kartik Purnima tomorrow, Dev Deepawali; 2 Kartik mornings left (Kartik day 28)",
    cta: "soft", path: "/muhurat/kartik-purnima-2026",
    card: {
      style: "plain", when: "Kartik, day 28",
      head: "Tomorrow,|the *full moon*.", sub: "Kartik Purnima, Tuesday 24 November.",
      cta: "Sit with the Ganga",
    },
    text: `
Get ready for the full moon. Tomorrow, Tuesday 24 November, is Kartik Purnima, and Kartik closes with it.

It is one of the 2 or 3 largest bathing days of the north Indian year. That evening is Dev Deepawali: the ghats are set with lamps from the water's edge upward, and at Har Ki Pauri the water carries them downstream.

2 Kartik mornings are left, today and tomorrow. Sit this morning and again tomorrow, and your second Sankalp Patra lands on the full moon.

Day 28 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-24", day: "Tue", lang: "en", style: "calendar", motion: false,
    theme: "Date: Kartik Purnima, the last Kartik snan, Dev Deepawali tonight (Kartik day 29)",
    cta: "soft", path: "/muhurat/kartik-purnima-2026",
    card: {
      style: "calendar", scene: "moon", kick: "Tuesday 24 November",
      title: "Kartik Purnima", sub: "Dev Deepawali tonight",
      line: "The last Kartik morning. Sit with the Ganga at dawn.",
      cta: "Sit with the Ganga",
    },
    text: `
Sit the last Kartik morning. Today is Kartik Purnima, the full moon that closes Kartika and the month of Kartik snan with it.

It is one of the 2 or 3 largest bathing days of the north Indian year. When the full moon falls with Krittika nakshatra, tradition holds the day to be stronger.

Tonight is Dev Deepawali. At Har Ki Pauri the whole flight of steps is set with lamps, and the water carries them downstream. Vishram Ghat in Mathura keeps it as the last of the Kartik lamp evenings.

Day 29 of Kartik. Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-25", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Kaveri at Talakaveri, the spring on Brahmagiri and its rising at Bhagamandala",
    cta: "soft", path: "/rivers/kaveri-talakaveri",
    card: {
      style: "plain", when: "Talakaveri, Kodagu",
      head: "Where the|*Kaveri*|begins.", sub: "A spring in a temple tank on Brahmagiri.",
      cta: "Sit with the Kaveri",
    },
    text: `
Begin where the Kaveri begins. At Talakaveri, on the Brahmagiri hill in Kodagu, the river rises as a spring in a small temple tank.

From the tank the water goes underground almost at once. It rises again a short way below, at Bhagamandala, where it meets the Kannike and the Sujyoti. Bhagamandala keeps that meeting as a triveni sangama of its own.

From there the Kaveri runs east across the Deccan to the Bay of Bengal, past Srirangapatna, Talakadu and Srirangam. At the spring its flow is about a thousandth of the other 5 waters', so the site ranks it against its own record since 1997.

Kartik has closed in the north. The Kaveri's own day is Tula Sankramana, and every morning in between is open for a snan.

Sit with the Kaveri this morning:`,
  },
  {
    date: "2026-11-26", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Godavari at Ram Kund, Panchavati, the kund steps cut in stone",
    cta: "soft", path: "/rivers/godavari-nashik",
    card: {
      style: "plain", when: "Ram Kund, Nashik",
      head: "The kund at|*Panchavati*.", sub: "The Godavari at Ram Kund, Nashik.",
      cta: "Sit with the Godavari",
    },
    text: `
Visit the kund at Panchavati. Ram Kund lies in the quarter of Nashik tied to Rama's years in exile, and tradition holds that Rama and Sita bathed here.

The kund steps are cut into stone. They hold water even when the river runs low.

The Godavari rises at Brahmagiri, above Trimbakeshwar, a short way upstream. From there it runs east across the whole peninsula to the Bay of Bengal, the longest river of southern India. At Ram Kund it is still a young river, a few tens of kilometres old.

Sit with the Godavari this morning:`,
  },
  {
    date: "2026-11-27", day: "Fri", lang: "en", style: "matchbox", motion: false,
    theme: "Price: eleven mornings for eleven, after Kartik",
    cta: "front", path: "/",
    card: {
      style: "matchbox", when: "Every morning",
      name: "Eleven mornings", tagline: "$11, £11 or €11",
      head: "*11* mornings|for 11.", seal: { a: "11", b: "for 11" },
      cta: "Start now",
    },
    text: `
Start your 11 mornings today. ${PRICE}

Each morning is 3 minutes with a sacred river as it runs that day: the reading, the breath, your sankalp, a minute of stillness, and the mark.

Every morning you sit, the press pulls a Sankalp Patra with the family's names on it, ready to send home.

Start this morning:`,
  },
  {
    date: "2026-11-28", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: the Triveni Sangam at Prayagraj, the line between two rivers, the Magh Mela sands",
    cta: "soft", path: "/hi/rivers/triveni-prayagraj",
    card: {
      style: "plain", when: "त्रिवेणी संगम, प्रयागराज",
      head: "दो नदियाँ।|*एक* रेखा।", sub: "गंगा और यमुना, प्रयागराज में।",
      cta: "संगम के साथ बैठिए",
    },
    text: `
प्रयागराज में वह रेखा देखिए। गंगा उत्तर से आती हैं और यमुना पश्चिम से, और कुछ दूर तक दोनों साथ-साथ बहती हैं: यमुना गहरी और धीमी, गंगा हल्की और तेज़। परंपरा मानती है कि सरस्वती यहीं अदृश्य रूप में मिलती हैं।

प्रयाग का अर्थ है यज्ञ का स्थान। नगर को तीर्थराज कहा जाता है।

शीत ऋतु में नदियाँ पीछे हटती हैं, और दोनों धाराओं के बीच रेत का विस्तार छूट जाता है। माघ मास में उसी रेती पर माघ मेला बसता है।

हर सुबह ३ मिनट नदी के साथ बैठिए: आज का प्रवाह, नदी के साथ एक श्वास, और आपका अपना संकल्प।

आज सुबह संगम के साथ बैठिए:`,
  },
  {
    date: "2026-11-29", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Practice: the mark, the last 20 seconds of every snan",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "The last 20 seconds",
      head: "Send it to|the *family*.", sub: "The mark: 20 seconds of every snan.",
      cta: "Sit with the Ganga",
    },
    text: `
Close the morning with the mark. The last 20 seconds of every snan belong to it.

One line writes itself into your register. Your Sankalp Patra is drawn from it: the family's names, one per line, the river and that morning's flow.

Then one press sends the sheet home. Each morning you keep joins the list on your account page.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-11-30", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Yamuna at Vishram Ghat, Mathura, first and last on the parikrama of the ghats",
    cta: "soft", path: "/rivers/yamuna-mathura",
    card: {
      style: "plain", when: "Vishram Ghat, Mathura",
      head: "First ghat.|*Last* ghat.", sub: "The Yamuna at Vishram Ghat, Mathura.",
      cta: "Sit with the Yamuna",
    },
    text: `
Rest at Vishram Ghat. Vishram means rest, and the tradition of Braj holds that Krishna rested here after killing Kansa.

It is the central ghat of Mathura. The riverfront runs to some 25 ghats, and the parikrama takes them in order, with Vishram first and last.

In Braj the Yamuna is Krishna's own river, the water he played in and the gopis carried. People address it with the affection due to someone loved.

Sit with the Yamuna this morning:`,
  },
  {
    date: "2026-12-01", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Ghat: Haridwar read two ways, the gate of Vishnu and the gate of Shiva",
    cta: "soft", path: "/rivers/ganga-haridwar",
    card: {
      style: "plain", when: "Har Ki Pauri, Haridwar",
      head: "Two names.|*One* gate.", sub: "The Ganga at Haridwar.",
      cta: "Sit with the Ganga",
    },
    text: `
Read Haridwar two ways. Hari-dwar is the gate of Vishnu. Har-dwar is the gate of Shiva.

Both names are kept, because the town is the doorway to Badrinath in one direction and Kedarnath in the other.

Here the Ganga comes out of the hills onto the plain, a long way down from Gaumukh. Har Ki Pauri, its ghat, means the steps of Hari.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-02", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Practice: the sankalp hold, 11 seconds of every snan",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "11 seconds",
      head: "Hold it|under your|*thumb*.", sub: "The sankalp: 11 seconds of every snan.",
      cta: "Sit with the Ganga",
    },
    text: `
Hold your sankalp under your thumb. 11 seconds of every snan belong to it.

Your own words come onto the screen, the ones you wrote when you set up. The water goes still.

Ink fills the line over 11 seconds. Lift early and it drains, and you hold again. Then the screen goes black for a minute while the river keeps running.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-03", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Calendar: Ekadashi tomorrow, Fri 4 Dec in every diaspora city; Vaikuntha Ekadashi Sun 20 Dec, 17 days on",
    cta: "soft", path: "/muhurat/ekadashi",
    card: {
      style: "plain", when: "Friday 4 December",
      head: "Ekadashi|*tomorrow*.", sub: "Vaikuntha Ekadashi follows on 20 December.",
      cta: "Sit with the Ganga",
    },
    text: `
Keep Ekadashi tomorrow, Friday 4 December. By your own sunrise it falls on the same date in New York, Toronto, London, Dubai and India.

Ekadashi is the eleventh tithi of each fortnight. It is first of all a fast kept at home, and a morning snan is a customary part of the day.

The next one is among the great days of the year: Vaikuntha Ekadashi, Sunday 20 December, 17 days from today. The south keeps it as the day the northern door of Vishnu's temples opens. The north keeps it as Mokshada Ekadashi, and as Gita Jayanti.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-04", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Date: Ekadashi today, Fri 4 Dec in every diaspora city, with the family on this morning's Patra; Vaikuntha Ekadashi Sun 20 Dec, 16 days on",
    cta: "soft", path: "/muhurat/ekadashi",
    card: {
      style: "plain", when: "Friday 4 December",
      head: "Ekadashi|*today*.", sub: "The eleventh tithi, twice a month.",
      cta: "Sit with the Ganga",
    },
    text: `
Keep Ekadashi today, Friday 4 December. By your own sunrise it falls on this date in New York, Toronto, London, Dubai and India.

Ekadashi is the eleventh tithi, and it comes twice a lunar month. It is first of all a fast kept at home, and a morning snan is a customary part of the day.

Put the family on this morning's Sankalp Patra: their names, one per line, the river, today's flow and the tithi.

Vaikuntha Ekadashi follows on Sunday 20 December, 16 days from today.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-05", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: the Godavari at Ram Kund, Nashik, by its older name Gautami; the longest river of the south",
    cta: "soft", path: "/hi/rivers/godavari-nashik",
    card: {
      style: "plain", when: "रामकुंड, नासिक",
      head: "एक और नाम:|*गौतमी*।", sub: "गोदावरी, रामकुंड, नासिक।",
      cta: "गोदावरी के साथ बैठिए",
    },
    text: `
गोदावरी को उनके पुराने नाम से जानिए: गौतमी। कथा है कि ऋषि गौतम ने शिव की कृपा से नदी को ब्रह्मगिरि से नीचे उतारा। आवाहन में आज भी गौतमी नाम ही लिया जाता है।

रामकुंड नासिक के पंचवटी में है, वह भाग जो राम के वनवास-काल से जुड़ा है। परंपरा है कि राम और सीता ने इसी कुंड पर स्नान किया था।

ब्रह्मगिरि से गोदावरी पूरे प्रायद्वीप को पार करके पूर्व में बंगाल की खाड़ी तक जाती हैं। दक्षिण भारत की सबसे लंबी नदी यही हैं।

हर सुबह ३ मिनट नदी के साथ बैठिए: आज का प्रवाह, नदी के साथ एक श्वास, और आपका अपना संकल्प।

आज सुबह गोदावरी के साथ बैठिए:`,
  },
  {
    date: "2026-12-06", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Practice: the stillness, 60 seconds near black over the night river",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "60 seconds",
      head: "Sit|*still*.", sub: "The stillness: 60 seconds of every snan.",
      cta: "Sit with the Ganga",
    },
    text: `
Sit still for 60 seconds. That is the fourth part of every snan.

The screen goes near black over the night river. The seconds left sit in dim ink at the foot, with a Next for the morning you need it.

Then the mark: 1 line writes itself into your register, and the Sankalp Patra is ready to send home.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-07", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "Calendar: Amavasya tomorrow, Tue 8 Dec by the sunrise at Har Ki Pauri",
    cta: "soft", path: "/muhurat/amavasya",
    card: {
      style: "plain", when: "Tuesday 8 December",
      head: "Amavasya|*tomorrow*.", sub: "The dark moon, when the departed are remembered.",
      cta: "Sit with the Ganga",
    },
    text: `
Mark tomorrow: Amavasya, Tuesday 8 December, by the sunrise at Har Ki Pauri.

Amavasya is the thirtieth tithi. The moon is dark and the waning fortnight ends.

Tradition gives the departed a fixed day each month, so remembrance is kept rather than left to chance. It is the traditional day for tarpana, water offered to the departed of one's line, and for a snan at a river.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-08", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Date: Amavasya today, remembrance in your own sankalp",
    cta: "soft", path: "/muhurat/amavasya",
    card: {
      style: "plain", when: "Tuesday 8 December",
      head: "Amavasya|*today*.", sub: "The thirtieth tithi. The moon is dark.",
      cta: "Sit with the Ganga",
    },
    text: `
Remember your own today. It is Amavasya, the dark moon, the day each month set aside for the departed.

Hold them in your sankalp this morning. It is in your own words, and Edit on your account opens it before you sit. You hold it under your thumb for 11 seconds while the ink fills.

The next Amavasya falls on Thursday 7 January.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-09", day: "Wed", lang: "en", style: "matchbox", motion: false,
    theme: "Price: 11 mornings from Thu 10 Dec end on Vaikuntha Ekadashi, Sun 20 Dec",
    cta: "front", path: "/",
    card: {
      style: "matchbox", when: "10 to 20 December",
      name: "Eleven mornings", tagline: "$11, £11 or €11",
      head: "*11* mornings|to Vaikuntha.", seal: { a: "11", b: "for 11" },
      cta: "Start now",
    },
    text: `
Count 11 mornings from tomorrow, Thursday 10 December. The 11th is Vaikuntha Ekadashi, Sunday 20 December.

${PRICE} Set up today and the first morning is ready when you wake.

Every morning gives the family a Sankalp Patra with their names on it, and the 11th carries the Ekadashi tithi.

Start this morning:`,
  },
  {
    date: "2026-12-10", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Kaveri, Talakaveri to Srirangam, the Vaikuntha Ekadashi of the south, 10 days on",
    cta: "soft", path: "/rivers/kaveri-talakaveri",
    card: {
      style: "plain", when: "Talakaveri, Kodagu",
      head: "From the spring|to *Srirangam*.", sub: "The Kaveri. Vaikuntha Ekadashi in 10 days.",
      cta: "Sit with the Kaveri",
    },
    text: `
Follow the Kaveri from its first spring. It rises in a temple tank on Brahmagiri, in Kodagu, goes underground almost at once and comes up again at Bhagamandala.

From there it runs east across the Deccan, past Srirangapatna, Shivanasamudra and Talakadu, to Srirangam.

Srirangam is the Vaikuntha Ekadashi of the south, and it stands on the Kaveri. That day falls on Sunday 20 December, 10 days from today.

Sit with the Kaveri this morning:`,
  },
  {
    date: "2026-12-11", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: the morning badge, from the second morning on; Vaikuntha Ekadashi 9 days on",
    cta: "soft", path: "/",
    card: {
      style: "plain", when: "Sankalp Patra",
      head: "Count your|*mornings*.", sub: "From the second morning, the sheet carries its number.",
      cta: "Sit with the Ganga",
    },
    text: `
Count your mornings on the sheet. From the second morning on, your Sankalp Patra carries a badge: 2nd morning, 7th morning, 11th morning.

Beside it: the family's names, one per line, the river, today's flow and its rank, the tithi, and the time in your zone and in IST.

Vaikuntha Ekadashi is 9 days away, on Sunday 20 December.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-12", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: Vaikuntha Ekadashi, Mokshada Ekadashi and Gita Jayanti, Sun 20 Dec, 8 days on",
    cta: "soft", path: "/hi/muhurat/vaikuntha-ekadashi-2026",
    card: {
      style: "plain", when: "रविवार २० दिसंबर",
      head: "वैकुंठ|*एकादशी*।", sub: "मोक्षदा एकादशी। गीता जयंती।",
      cta: "गंगा के साथ बैठिए",
    },
    text: `
तैयारी कीजिए: वैकुंठ एकादशी रविवार, २० दिसंबर को है, आज से ८ दिन बाद।

यह मार्गशीर्ष शुक्ल पक्ष की एकादशी है। पूरे दक्षिण में यह वह दिन है जब विष्णु मंदिरों का उत्तर द्वार खोला जाता है। उत्तर में इसे मोक्षदा एकादशी कहते हैं।

माना जाता है कि इसी दिन गीता कही गई, इसलिए यह गीता जयंती भी है। उपवास से पहले का स्नान रखा जाता है, और हरिद्वार और प्रयागराज की सुबह भरी होती है।

हर सुबह ३ मिनट नदी के साथ बैठिए: आज का प्रवाह, नदी के साथ एक श्वास, और आपका अपना संकल्प।

आज सुबह गंगा के साथ बैठिए:`,
  },
  {
    date: "2026-12-13", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Practice: the breath, 4 seconds up and 6 down, today's flow sets the size; Vaikuntha Ekadashi 7 days on",
    cta: "soft", path: "/snan",
    card: {
      style: "plain", when: "45 seconds",
      head: "Breathe with|the *river*.", sub: "It rises for 4 seconds and falls for 6.",
      cta: "Sit with the Ganga",
    },
    text: `
Breathe with the river this morning. The breath is 45 seconds of every snan.

The water on your screen rises for 4 seconds and falls for 6. Breathe in as it rises. Breathe out as it falls.

Today's flow sets how far it travels. A river in flood breathes bigger.

Vaikuntha Ekadashi is 7 days away, on Sunday 20 December.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-14", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "River: the Shipra at Ram Ghat, Ujjain, the river of the Simhastha; Vaikuntha Ekadashi 6 days on",
    cta: "soft", path: "/rivers/shipra-ujjain",
    card: {
      style: "plain", when: "Ram Ghat, Ujjain",
      head: "The river|of the|*Simhastha*.", sub: "The Shipra. The Kumbh returns when Jupiter enters Simha.",
      cta: "Sit at Ram Ghat",
    },
    text: `
Know the Shipra by its Kumbh. Tradition places Ujjain among the 4 sites where a drop of the amrit fell. The Kumbh returns here when Jupiter enters Simha, and the city calls it Simhastha.

Ram Ghat is the oldest of Ujjain's bathing ghats on the Shipra, and the Simhastha is centred on it.

The Shipra is a small river, a couple of hundred kilometres from its rise in the hills to its meeting with the Chambal. The monsoon feeds it.

Vaikuntha Ekadashi is 6 days away, on Sunday 20 December.

Sit at Ram Ghat this morning:`,
  },
  {
    date: "2026-12-15", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "River: the Triveni Sangam at Prayagraj, the line between the Ganga and the Yamuna, the winter sands; Vaikuntha Ekadashi 5 days on",
    cta: "soft", path: "/rivers/triveni-prayagraj",
    card: {
      style: "plain", when: "The Sangam, Prayagraj",
      head: "Two rivers.|*One* line.", sub: "The Ganga and the Yamuna, side by side.",
      cta: "Sit with the Sangam",
    },
    text: `
See the line at Prayagraj. The Ganga arrives from the north and the Yamuna from the west, and for a stretch the 2 run side by side before they mix: the Yamuna darker and slower, the Ganga paler and quicker.

Tradition holds that the Sarasvati joins them here unseen. The 3 give the place its name: Triveni, 3 braids.

In winter the rivers fall back and leave a plain of sand between the 2 channels. The Magh Mela is built on that sand each year through Magha.

Vaikuntha Ekadashi is 5 days away, on Sunday 20 December.

Sit with the Sangam this morning:`,
  },
  {
    date: "2026-12-16", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Date: Sankranti, the sun entered Dhanu at 10:30 IST, Wed 16 Dec; Vaikuntha Ekadashi 4 days on",
    cta: "soft", path: "/muhurat/sankranti",
    card: {
      style: "plain", when: "Wednesday 16 December",
      head: "The sun|enters|*Dhanu*.", sub: "Sankranti, 10:30 IST. 12 of them make the solar year.",
      cta: "Sit with the Ganga",
    },
    text: `
Mark the sankranti. Today, Wednesday 16 December, the sun crossed into Dhanu at 10:30 IST: midnight in New York and Toronto, 05:00 in London, 09:00 in Dubai.

A sankranti is the instant the sun crosses from one sidereal rashi into the next. 12 of them make the solar year. Each is a joint in the year, and a snan and a gift are customary at it.

The next one is Makar Sankranti in January, when the sun turns north.

Vaikuntha Ekadashi is 4 days away, on Sunday 20 December.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-17", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Calendar: Vaikuntha Ekadashi, Sun 20 Dec, 3 days on, Mokshada Ekadashi and Gita Jayanti, kept at 3 waters",
    cta: "soft", path: "/muhurat/vaikuntha-ekadashi-2026",
    card: {
      style: "plain", when: "Sunday 20 December",
      head: "Vaikuntha|*Ekadashi*|in 3 days.", sub: "Mokshada Ekadashi. Gita Jayanti. Kept at 3 waters.",
      cta: "Sit with the Ganga",
    },
    text: `
Mark Sunday 20 December: Vaikuntha Ekadashi, 3 days from today, by the sunrise at Har Ki Pauri.

It is the 11th of the bright fortnight of Margashirsha. Across the south it is the day the northern door of Vishnu's temples is opened. The north calls it Mokshada Ekadashi, and it is Gita Jayanti too: the day the Gita is held to have been spoken.

The snan before the fast is kept. 3 of the 6 waters keep the day: the Ganga at Har Ki Pauri, the Sangam at Prayagraj, and the Kaveri, the river of Srirangam.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-18", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: the 2 clocks and the distance, your zone and IST on one sheet; Vaikuntha Ekadashi 2 days on",
    cta: "soft", path: "/",
    card: {
      style: "plain", when: "Sankalp Patra",
      head: "Two clocks.|*One* sheet.", sub: "Your time and IST, with the distance to the water.",
      cta: "Sit with the Ganga",
    },
    text: `
Read 2 clocks on your sheet. Every Sankalp Patra carries the time of your snan twice: in your own zone and in IST.

Beside them stands the distance from your place to the water, in kilometres. The family at home reads the hour on their own clock.

The sheet also carries the family's names, one per line, the river, today's flow and its rank, and the tithi.

Vaikuntha Ekadashi is 2 days away, on Sunday 20 December.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-19", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: Vaikuntha Ekadashi tomorrow, Sun 20 Dec, the Brahma muhurat at Har Ki Pauri and in 4 cities",
    cta: "soft", path: "/hi/muhurat/vaikuntha-ekadashi-2026",
    card: {
      style: "plain", when: "कल, रविवार २० दिसंबर",
      head: "कल|वैकुंठ|*एकादशी*।", sub: "ब्रह्म मुहूर्त, हर की पौड़ी: ०५:१७ से ०६:१३।",
      cta: "गंगा के साथ बैठिए",
    },
    text: `
कल, रविवार २० दिसंबर, वैकुंठ एकादशी है: मार्गशीर्ष शुक्ल पक्ष की एकादशी।

उत्तर भारत इसे मोक्षदा एकादशी और गीता जयंती के रूप में रखता है। दक्षिण के विष्णु मंदिर इसी भोर अपना उत्तर द्वार खोलते हैं।

स्नान ब्रह्म मुहूर्त में रखा जाता है, सूर्योदय से पहले। कल का ब्रह्म मुहूर्त, हर जगह की अपनी घड़ी से:
हर की पौड़ी, हरिद्वार: ०५:१७ से ०६:१३
न्यूयॉर्क: ०५:१८ से ०६:१७
टोरंटो: ०५:४६ से ०६:४७
लंदन: ०५:५३ से ०६:५८
दुबई: ०५:११ से ०६:०५

पहले स्नान, फिर व्रत। पारण अगली सुबह, द्वादशी को होता है।

आज सुबह गंगा के साथ बैठिए:`,
  },
  {
    date: "2026-12-20", day: "Sun", lang: "en", style: "calendar", motion: false,
    theme: "Date: Vaikuntha Ekadashi today, Sun 20 Dec, Mokshada Ekadashi and Gita Jayanti, the Brahma muhurat at Har Ki Pauri and in 4 cities",
    cta: "soft", path: "/muhurat/vaikuntha-ekadashi-2026",
    card: {
      style: "calendar", scene: "dawn", kick: "Sunday 20 December",
      title: "Vaikuntha Ekadashi", sub: "Mokshada Ekadashi. Gita Jayanti.",
      rows: [["Brahma muhurat, Har Ki Pauri", "05:17 IST"], ["Brahma muhurat, New York", "05:18"], ["Brahma muhurat, London", "05:53"]],
      cta: "Sit with the Ganga",
    },
    text: `
Keep Vaikuntha Ekadashi today, Sunday 20 December. One morning carries 3 names: Vaikuntha Ekadashi in the south, Mokshada Ekadashi and Gita Jayanti in the north.

At Srirangam, on its island in the Kaveri, the temple opens the Paramapada Vasal, Vishnu's northern door, at dawn.

The bath is kept in Brahma muhurat, before sunrise. This morning's window, on each place's own clock:
Har Ki Pauri, Haridwar: 05:17 to 06:13
New York: 05:18 to 06:17
Toronto: 05:46 to 06:47
London: 05:53 to 06:58
Dubai: 05:11 to 06:05

The bath comes first and the fast follows. The fast is broken tomorrow morning, on dvadashi.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-21", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "Date: Vaikunta Dvadashi, Mon 21 Dec, the morning after; the fast broken, the Chakrasnanam at Tirumala",
    cta: "soft", path: "/muhurat/vaikuntha-ekadashi-2026",
    card: {
      style: "plain", when: "Monday 21 December",
      head: "The morning|*after*.", sub: "Vaikunta Dvadashi. The fast is broken today.",
      cta: "Sit with the Kaveri",
    },
    text: `
Break the fast this morning. Today, Monday 21 December, is dvadashi, the morning after Vaikuntha Ekadashi.

At Tirumala this morning has its own bath. TTD bathes the Sudarshana Chakra in the Swami Pushkarini tank, the rite called Chakrasnanam, and names the day Swami Pushkarini Teertha Mukkoti.

Devotees bathe in the Pushkarini the same morning. The Chakrasnanam comes a few times a year, and Vaikunta Dvadashi is one of them.

Sit with the Kaveri this morning:`,
  },
  {
    date: "2026-12-22", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Calendar: Purnima tomorrow, Wed 23 Dec by the sunrise at Har Ki Pauri, kept at all 6 waters",
    cta: "soft", path: "/muhurat/purnima",
    card: {
      style: "plain", when: "Wednesday 23 December",
      head: "Purnima|*tomorrow*.", sub: "The full moon, once every lunar month.",
      cta: "Sit with the Ganga",
    },
    text: `
Mark tomorrow: Purnima, Wednesday 23 December, by the sunrise at Har Ki Pauri.

Purnima is the 15th tithi of the waxing fortnight, the night the moon stands full. It closes the bright half of the month. At the northern ghats it closes the lunar month too.

Tradition keeps the day with a snan, a gift and a simple vow. It is kept at all 6 waters, so choose the river you grew up near.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-23", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Date: Purnima today, Wed 23 Dec, the quiet Purnimas that make a practice regular; the next on Fri 22 Jan",
    cta: "soft", path: "/muhurat/purnima",
    card: {
      style: "plain", when: "Wednesday 23 December",
      head: "Purnima|*today*.", sub: "The fifteenth tithi. The moon is full.",
      cta: "Sit with the Ganga",
    },
    text: `
Keep Purnima today, Wednesday 23 December, by the sunrise at Har Ki Pauri. It is the 15th tithi of the waxing fortnight, the night the moon stands full.

Every lunar month has one. Kartika, Magha and Vaishakha Purnima carry their own names and their own crowds. The others pass quietly, and they are the ones that make a practice regular.

Purnima belongs to every river alike, so choose the one you grew up near. The next Purnima falls on Friday 22 January.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-24", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Calendar: Makar Sankranti, Fri 15 Jan 2027, 22 days on; the crossing at 9:15 PM IST on the 14th, the Brahma muhurat at 2 waters and in 4 cities",
    cta: "soft", path: "/muhurat/makar-sankranti-2027",
    card: {
      style: "plain", when: "Friday 15 January",
      head: "Makar|*Sankranti*|in 22 days.", sub: "The sun turns north. Kept at all 6 waters.",
      cta: "Sit with the Sangam",
    },
    text: `
Mark Friday 15 January: Makar Sankranti, 22 days from today. The sun turns north.

The sun enters Makara at 9:15 PM IST on Thursday 14 January. That crossing comes after sunset, so the bath moves to the next sunrise: the morning of the 15th.

The bath is kept in Brahma muhurat. The window that morning, on each place's own clock:
Sangam, Prayagraj: 5:03 AM to 5:56 AM
Har Ki Pauri, Haridwar: 5:25 AM to 6:19 AM
New York: 5:22 AM to 6:20 AM
Toronto: 5:50 AM to 6:49 AM
London: 5:54 AM to 6:57 AM
Dubai: 5:20 AM to 6:13 AM

The day is kept at all 6 waters. Magh Mela opens on the Sangam sands the same morning.

Sit with the Sangam this morning:`,
  },
  {
    date: "2026-12-25", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: free every morning, the snan and the sheet, with one chosen prayer; Makar Sankranti 21 days on",
    cta: "soft", path: "/",
    card: {
      style: "plain", when: "Sankalp Patra",
      head: "Free,|*every*|morning.", sub: "The snan and the sheet. Free for good.",
      cta: "Sit with the Ganga",
    },
    text: `
Send this morning home, free. Every snan ends with a Sankalp Patra: the family's names, one per line, the river as it ran, the tithi and the hour.

The snan is free, every morning, and so is the sheet. Free for good.

Choose one prayer for your sheet, and it stands on the Patra beside the names. The sheet opens ready for the family group.

Makar Sankranti is 21 days away, on Friday 15 January.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-26", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: the Yamuna at Vishram Ghat, Mathura, Krishna's own river, the parikrama of the ghats; Makar Sankranti 20 days on",
    cta: "soft", path: "/hi/rivers/yamuna-mathura",
    card: {
      style: "plain", when: "विश्राम घाट, मथुरा",
      head: "कृष्ण की|अपनी|*यमुना*।", sub: "घाटों की परिक्रमा यहीं से शुरू, यहीं पूरी।",
      cta: "यमुना के साथ बैठिए",
    },
    text: `
विश्राम घाट पर ठहरिए। ब्रज की परंपरा है कि कंस-वध के बाद कृष्ण ने मथुरा के इसी घाट पर विश्राम किया था। घाट का नाम वहीं से है।

ब्रज में यमुना कृष्ण की अपनी नदी हैं, वही जल जिसमें वे खेले और जिसे गोपियाँ भरकर लाईं। उन्हें स्नेह के भाव से पुकारा जाता है।

मथुरा के तट पर लगभग २५ घाट हैं। परिक्रमा उन्हें क्रम से लेती है: विश्राम घाट पहला भी है और अंतिम भी।

यमुना सूर्य की पुत्री हैं। सूर्य का पर्व मकर संक्रांति २० दिन बाद है, शुक्रवार १५ जनवरी को।

आज सुबह यमुना के साथ बैठिए:`,
  },
  {
    date: "2026-12-27", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Practice: the reading, the first 15 seconds, today's flow against this week of the year since 1997; Makar Sankranti 19 days on",
    cta: "soft", path: "/",
    card: {
      style: "plain", when: "The reading",
      head: "15 seconds|with the|*Godavari*.", sub: "Its flow today, beside this week since 1997.",
      cta: "Sit with the Godavari",
    },
    text: `
Give your first 15 seconds to the river. Every snan opens with the reading: the flow, as it runs today.

The figure comes with a rank. Today's flow stands beside the same week of the year, every year since 1997, so you see at a glance if the river is running high, low or near its usual.

Then the breath, your sankalp, a minute of stillness, and the mark. 3 minutes, start to finish.

Makar Sankranti is 19 days away, on Friday 15 January.

Sit with the Godavari this morning:`,
  },
  {
    date: "2026-12-28", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "River: the Ganga at Har Ki Pauri, where it leaves the hills, Brahmakund and the amrit; Makar Sankranti opens the Haridwar Kumbh 2027, 18 days on",
    cta: "soft", path: "/rivers/ganga-haridwar",
    card: {
      style: "plain", when: "Har Ki Pauri, Haridwar",
      head: "Where the|*Ganga* meets|the plain.", sub: "The Haridwar Kumbh opens in 18 days.",
      cta: "Sit with the Ganga",
    },
    text: `
Meet the Ganga where it leaves the hills. At Haridwar the river comes out onto the plain, a long way down from Gaumukh.

Har Ki Pauri means the steps of Hari. Set into the ghat is Brahmakund, where tradition holds a drop of the amrit fell after the churning of the ocean. That tradition gives Haridwar one of the 4 Kumbh Melas.

The Haridwar Kumbh 2027 opens on Makar Sankranti, the first of its 10 bathing days. That is Friday 15 January, 18 days from today.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-29", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Panchang: Brahma muhurat tomorrow, Wed 30 Dec, in Houston, Chicago, San Jose, Leicester and Singapore; Makar Sankranti 17 days on",
    cta: "soft", path: "/panchang",
    card: {
      style: "plain", when: "Wednesday 30 December",
      head: "Brahma muhurat.|*Tomorrow.*", sub: "The hour before dawn, in 5 cities.",
      rows: [["Houston", "5:26 to 6:21 AM"], ["Chicago", "5:19 to 6:18 AM"], ["San Jose", "5:26 to 6:23 AM"], ["Leicester", "6:05 to 7:10 AM"], ["Singapore", "5:30 to 6:17 AM"]],
      cta: "Sit with the Ganga",
    },
    text: `
Set your alarm for tomorrow's Brahma muhurat: the hour before dawn, kept by tradition for prayer, study and the morning snan.

Wednesday 30 December, on each city's own clock:
Houston: 5:26 AM to 6:21 AM
Chicago: 5:19 AM to 6:18 AM
San Jose: 5:26 AM to 6:23 AM
Leicester: 6:05 AM to 7:10 AM
Singapore: 5:30 AM to 6:17 AM

The window follows your own sunrise, so every city keeps its own. The snan takes 3 minutes of it.

Makar Sankranti is 17 days away, on Friday 15 January.

Sit with the Ganga this morning:`,
  },
  {
    date: "2026-12-30", day: "Wed", lang: "en", style: "plain", motion: false,
    theme: "Ghat: the Triveni Sangam at Prayagraj, the city of tents on the winter sands, kalpavas from Paush Purnima; Makar Sankranti opens the Magh Mela, 16 days on",
    cta: "soft", path: "/rivers/triveni-prayagraj",
    card: {
      style: "plain", when: "The Sangam, Prayagraj",
      head: "A city|on the sand of|the *Sangam*.", sub: "The Magh Mela opens in 16 days.",
      cta: "Sit with the Sangam",
    },
    text: `
Watch the sands at Prayagraj. In winter the Ganga and the Yamuna fall back and leave a plain of sand between them, and a city of tents goes up on it.

That city is the Magh Mela. Its opening bath is Makar Sankranti, Friday 15 January, 16 days from today.

Some pilgrims stay the whole month. This is kalpavas: a tent on the riverbed, one meal a day, and a bath at first light every morning. It starts on Paush Purnima, Friday 22 January.

When the river returns, the city comes down.

Sit with the Sangam this morning:`,
  },
  {
    date: "2026-12-31", day: "Thu", lang: "en", style: "plain", motion: false,
    theme: "Calendar: the snan days of January 2027, Ekadashi on Sun 3 Jan to Magh Snan from Sat 23 Jan; Makar Sankranti 15 days on",
    cta: "soft", path: "/muhurat",
    card: {
      style: "plain", when: "January 2027",
      head: "January,|by the|*river*.", sub: "The snan days that open the year.",
      rows: [["Ekadashi", "Sun 3 Jan"], ["Amavasya", "Thu 7 Jan"], ["Makar Sankranti", "Fri 15 Jan"], ["Ekadashi", "Tue 19 Jan"], ["Paush Purnima", "Fri 22 Jan"]],
      cta: "Sit with the Ganga",
    },
    text: `
Write January's snan days on the family calendar. 2027 opens with 5 of them, by the sunrise at Har Ki Pauri.

Ekadashi: Sunday 3 January
Amavasya: Thursday 7 January
Makar Sankranti: Friday 15 January
Ekadashi: Tuesday 19 January
Paush Purnima: Friday 22 January

Makar Sankranti, 15 days from today, is the great one: the sun turns north, and the day is kept at all 6 waters.

Magh Snan follows on Saturday 23 January, a month on the sands at Prayagraj.

Start today, on the last morning of 2026. The snan takes 3 minutes.

Sit with the Ganga this morning:`,
  },
  {
    date: "2027-01-01", day: "Fri", lang: "en", style: "plain", motion: false,
    theme: "Patra: the first sheet of 2027, a sankalp for the year; Ekadashi on Sun 3 Jan, Makar Sankranti 14 days on",
    cta: "front", path: "/",
    card: {
      style: "plain", when: "Friday 1 January 2027",
      head: "The first|*Patra*|of 2027.", sub: "The family's names, on the year's first sheet.",
      cta: "Sit with the Ganga",
    },
    text: `
Send home the first Sankalp Patra of 2027. It carries today's date, the family's names, one per line, the river as it runs this morning, the tithi and the hour.

Make a sankalp for the year first: one intention, in your own words. Then sit for 3 minutes, and the sheet opens ready for the family group.

The year's first Ekadashi is Sunday 3 January, by the sunrise at Har Ki Pauri. Makar Sankranti is 14 days away, on Friday 15 January.

The snan and the sheet are free, every morning.

Sit with the Ganga this morning:`,
  },
  {
    date: "2027-01-02", day: "Sat", lang: "hi", style: "plain", motion: false,
    theme: "Hindi: the first Ekadashi of 2027 by your own sunrise, Sat 2 Jan in New York and Toronto, Sun 3 Jan in London, Dubai and at Har Ki Pauri; Makar Sankranti 13 days on",
    cta: "soft", path: "/hi/muhurat/ekadashi",
    card: {
      style: "plain", when: "२ और ३ जनवरी २०२७",
      head: "साल की|पहली|*एकादशी*।", sub: "अपने सूर्योदय से रखिए।",
      rows: [["न्यूयॉर्क, टोरंटो", "शनि, २ जन॰"], ["लंदन, दुबई", "रवि, ३ जन॰"], ["हर की पौड़ी", "रवि, ३ जन॰"]],
      cta: "गंगा के साथ बैठिए",
    },
    text: `
साल की पहली एकादशी अपने सूर्योदय से रखिए। इस बार यह २ तारीख़ों पर है, और दोनों सही हैं।

एकादशी हर पक्ष की ग्यारहवीं तिथि है। दिन वही गिना जाता है जिसके सूर्योदय पर यह तिथि चल रही हो।

प्रातः स्नान इस दिन की रीति का अंग है। ब्रह्म मुहूर्त, हर जगह की अपनी घड़ी से:

शनिवार, २ जनवरी
न्यूयॉर्क: सुबह ५:२२ से ६:२१
टोरंटो: सुबह ५:५१ से ६:५१

रविवार, ३ जनवरी
हर की पौड़ी, हरिद्वार: सुबह ५:२३ से ६:१८
लंदन: सुबह ५:५७ से ७:०१
दुबई: सुबह ५:१७ से ६:११

मकर संक्रांति १३ दिन बाद है, शुक्रवार १५ जनवरी को।

आज सुबह गंगा के साथ बैठिए:`,
  },
  {
    date: "2027-01-03", day: "Sun", lang: "en", style: "plain", motion: false,
    theme: "Date: Ekadashi today, Sun 3 Jan, at Har Ki Pauri, London, Dubai, Singapore and Sydney, dvadashi in New York, Toronto and Houston; the next on Tue 19 Jan, Makar Sankranti 12 days on",
    cta: "soft", path: "/muhurat/ekadashi",
    card: {
      style: "plain", when: "Sunday 3 January",
      head: "2027's first|*Ekadashi*|is here.", sub: "The 11th tithi, kept at all 6 waters.",
      cta: "Sit with the Ganga",
    },
    text: `
Keep the first Ekadashi of 2027 today, Sunday 3 January, by the sunrise at Har Ki Pauri. London, Dubai, Singapore and Sydney keep it today too.

In New York, Toronto and Houston it fell yesterday. This morning there is dvadashi, the 12th tithi, when the fast is broken.

Ekadashi is the 11th tithi of each fortnight. It is a fast kept at home, and a morning snan is a customary part of the day.

The snan takes 3 minutes. Your sankalp takes 11 seconds of it: one intention, in your own words, held under your thumb.

The next Ekadashi is Tuesday 19 January. Makar Sankranti comes first, 12 days from today, on Friday 15 January.

Sit with the Ganga this morning:`,
  },
  {
    date: "2027-01-04", day: "Mon", lang: "en", style: "plain", motion: false,
    theme: "River: the Godavari and its Kumbh, the Simhastha at Nashik and Trimbakeshwar, open since 31 Oct 2026, the first Amrit Snan on Mon 2 Aug 2027; Amavasya 3 days on",
    cta: "soft", path: "/kumbh",
    card: {
      style: "plain", when: "Nashik, 2027",
      head: "The|*Godavari*|has its Kumbh.", sub: "The Simhastha, at Nashik and Trimbakeshwar.",
      cta: "Sit with the Godavari",
    },
    text: `
Follow the Godavari through its Kumbh year. The Simhastha is kept at Nashik and Trimbakeshwar when Jupiter stands in Simha, about once in 12 years.

The published calendar opened the mela on 31 October 2026 with the raising of the flag. Its first Amrit Snan is set for Monday 2 August 2027, a Somvati Amavasya. The dates are provisional.

The mela has 2 bathing places: Ram Kund in Nashik and the Kushavarta kund at Trimbakeshwar, about 45 kilometres apart.

This month's Amavasya is 3 days away, on Thursday 7 January, by the sunrise at Har Ki Pauri.

Sit with the Godavari this morning:`,
  },
  {
    date: "2027-01-05", day: "Tue", lang: "en", style: "plain", motion: false,
    theme: "Panchang: Amavasya on Thu 7 Jan by each city's own sunrise, with the Brahma muhurat in Edison, Toronto, Vancouver, Birmingham and Abu Dhabi; Makar Sankranti 10 days on",
    cta: "soft", path: "/muhurat/amavasya",
    card: {
      style: "plain", when: "Thursday 7 January",
      head: "Amavasya,|in *2 days*.", sub: "Brahma muhurat that morning, in 5 cities.",
      rows: [["Edison", "5:24 to 6:22 AM"], ["Toronto", "5:51 to 6:51 AM"], ["Vancouver", "7:01 to 8:04 AM"], ["Birmingham", "6:07 to 7:12 AM"], ["Abu Dhabi", "5:21 to 6:14 AM"]],
      cta: "Sit with the Ganga",
    },
    text: `
Set your alarm for Amavasya: Thursday 7 January, 2 days from today.

Amavasya is the 30th tithi, when the moon is dark and the waning fortnight ends. Tradition keeps it for remembering the departed of the family, with a snan and a gift at a river.

Brahma muhurat that Thursday, on each city's own clock:
Edison: 5:24 AM to 6:22 AM
Toronto: 5:51 AM to 6:51 AM
Vancouver: 7:01 AM to 8:04 AM
Birmingham: 6:07 AM to 7:12 AM
Abu Dhabi: 5:21 AM to 6:14 AM

All 5 cities keep the same date, each by its own sunrise. So does Har Ki Pauri.

The snan takes 3 minutes. Makar Sankranti follows, 10 days from today, on Friday 15 January.

Sit with the Ganga this morning:`,
  },
];
