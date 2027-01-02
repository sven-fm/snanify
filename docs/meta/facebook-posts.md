# Facebook posts

One post a day on the Snanify Page (facebook.com/snanify), scheduled in Facebook for 05:00 in
New York, give or take a quarter hour, so it is waiting when the diaspora wakes. The scheduled
task `snanify-facebook-posts` writes it, renders the card, schedules it and logs it here. Edit
this file to steer it: the task reads it every morning.

**17 October to 15 November 2026 is made.** `docs/meta/facebook-calendar.md` holds thirty
ready posts (words, card or video, link) from `ads/social/calendar.mjs`, in the campaign
print of the brand kit (`brand/README.md`): PLAIN marigold by default, calendar art for
festival days, the signboard for a few loud days, the matchbox for the eleven-morning pack. On those dates the task publishes
the prepared post as it is; the weekday themes below are for the days after.

## The rules every post is written under

The two rules from `CLAUDE.md` hold here too:

1. Never claim a physical rite happened. Nothing is performed, offered or witnessed for anyone.
2. Never make a promise that is not true. Nothing about karma, sins, blessings or the soul.

And the house style: proud, warm, plain. Short sentences built on a noun and a verb. No
negative constructions, no em dashes, no apologies, no hedging. The practice is "the snan", the
sheet is the "Sankalp Patra", a pack is its count.

Facts:

- Every figure comes from www.snanify.com that same morning: /live and /rivers/[river] for flow
  and rank, /panchang/[city] for sunrise, Brahma muhurat and tithi, /muhurat for the calendar.
  Never invent or round a figure into something new. The flow is "today's flow" or "as it runs
  today", never "measured".
- Pictures: our own cards from `ads/src/render-post.mjs`, the specimen sheet at
  https://www.snanify.com/specimen, the six engraved ghats in `public/waters/` (credits in
  `src/content/live/pictures.ts`), or a Wikimedia Commons picture under CC BY or CC BY-SA, with
  the author and licence on the card or in the text. Nothing else: no stock, no screenshots of
  other people's posts, no AI pictures of gods, ghats or people.

Meta's rules: never tell readers who they are ("Hindus abroad, ..."), never ask for likes,
shares or tags, never "comment AMEN". A plain question is fine once a week.

Every post ends with one link, tagged:
`https://www.snanify.com/<path>?utm_source=facebook&utm_medium=organic&utm_campaign=daily`

## The week

| Day | Theme | Card | Link |
| --- | --- | --- | --- |
| Monday | **The river today.** One of the six waters, its flow and rank this morning, in a sentence with the state word the site uses (running full, low, near its usual). Rotate the six in order. | figure | /rivers/[river] |
| Tuesday | **Panchang in a city.** Brahma muhurat, sunrise, tithi, tithi end and sunset for one diaspora city. Rotate: New York, London, Toronto, Dubai, Houston, Sydney, Edison, Leicester, Jersey City, Singapore, Chicago, Birmingham, Bay Area (San Jose), Abu Dhabi. | rows | /panchang/[city] |
| Wednesday | **A ghat.** One of the six places: two or three sentences from its page on snanify.com (the story of the place, in the third person), with its engraved picture and credit. | plate | /rivers/[river] |
| Thursday | **The calendar.** The next snan day or festival on /muhurat: its name, its date, the days left, the hour at the ghat. | rows or figure | /muhurat/[occasion] |
| Friday | **The Sankalp Patra.** Today's specimen sheet, as it is, with one line on what the sheet carries and that it goes to the family group. | the specimen | / |
| Saturday | **हिंदी में.** A Hindi post: the river today or a ghat, written in idiomatic Hindi (not a translation of the English). | figure or plate, Hindi | /hi/... |
| Sunday | **The practice.** One part of the three minutes (the reading, the breath, the sankalp, the stillness, the mark), or one example sankalp from the setup page, or the six waters. | text card | /snan |

**Occasion days come first.** On a day /muhurat names (Ekadashi, Purnima, Amavasya, Sankranti,
Kartik snan, Diwali, Chhath, Dev Deepawali, Kartik Purnima, Makar Sankranti, Mauni Amavasya,
Maha Shivratri and the rest), post about that day instead: its name, what the day is kept for in
tradition (third person), its hour at the ghat, and the river that morning. During Kartik snan
(27 October to 24 November 2026) mention it in the Monday and Thursday posts too.

## Ideas to draw on

- The rank as news: "The Godavari at Nashik is running in its top tenth for October."
- Same morning, two clocks: "Brahma muhurat in Toronto is 05:41. At Har Ki Pauri it is 15:11."
- Distance: "Edison to Haridwar: 12,000 km. Three minutes."
- The six waters as a set, one line each.
- An example sankalp to take as it is, from the setup page.
- What the Patra carries, line by line: the names, the water, the figure, the tithi, the hour.
- The record: "Every day since 1997" and what the archive shows for this week.
- Occasion countdowns: "Kartik Purnima in 11 days."
- A ghat's own calendar: what each place keeps on its days.

## Posted

| Date (NY) | Time (NY) | Theme | Headline | Card | Link |
| --- | --- | --- | --- | --- | --- |
| 2026-10-14 | 05:00 | A ghat: Ganga at Har Ki Pauri (Wednesday; scheduled on 13 Oct after 05:00 had passed) | Where the Ganga leaves the mountains | ads/posts/2026-10-14/card.png | https://www.snanify.com/rivers/ganga-haridwar?utm_source=facebook&utm_medium=organic&utm_campaign=daily |
| 2026-10-15 | 04:45 | The calendar: Kaveri Sankramana, Sat 17 Oct, 19:58 IST (Thursday) | The Kaveri rises at its source | ads/posts/2026-10-15/card.png | https://www.snanify.com/muhurat/tula-sankramana-2026?utm_source=facebook&utm_medium=organic&utm_campaign=daily |
| 2026-10-16 | 05:10 | The Sankalp Patra: today's specimen, Ganga at Har Ki Pauri, running full, 732 m³/s, 86th percentile (Friday; Tula Sankranti tomorrow is mentioned in one line, the occasion post itself falls to Saturday) | Today's Sankalp Patra, as it came off the press | ads/posts/2026-10-16/specimen.png | https://www.snanify.com/?utm_source=facebook&utm_medium=organic&utm_campaign=daily |
| 2026-10-18 | 05:00 | Practice: the sankalp, with the three example sankalps from setup (Sunday; ready from the calendar, B2 matchbox) | Every snan holds a sankalp: one intention, in your own words. | ads/social/posts/2026-10-18/card.png | https://www.snanify.com/snan?utm_source=facebook&utm_medium=organic&utm_campaign=daily&utm_content=2026-10-18 |
| 2026-10-18 | 17:05 | Date: Kaveri Sankramana (the 17 Oct post, published on 18 Oct by hand after the 17th's run lost the Chrome extension; worded "yesterday"; new brand design, calendar art; went up as a reel) | Yesterday at 19:58 IST the sun entered Tula | ads/social/posts/2026-10-17/video.mp4 | https://www.snanify.com/rivers/kaveri-talakaveri?utm_source=facebook&utm_medium=organic&utm_campaign=daily&utm_content=2026-10-17 |
| 2026-10-19 | 05:00 | River: the Ganga's daily figure, ranked against every day since 1997 (scheduled 19 Oct in Business Suite, a reel) | Read the Ganga this morning. Har Ki Pauri gets 1 number each day: its flow today, in cubic metres a second. | ads/social/posts/2026-10-19/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-20 | 05:00 | Panchang: Brahma muhurat tomorrow in five diaspora cities (scheduled 19 Oct in Business Suite) | Set your alarm for Brahma muhurat: the hour before dawn, kept by tradition for prayer, study and the morning snan. It opens about 96 minutes before sunrise and closes about 48 minutes before it. | ads/social/posts/2026-10-20/card.png | none in the post; the Page Sign up button |
| 2026-10-21 | 05:00 | Date: Ashwin Shukla Ekadashi falls on 21 Oct in the Americas, 22 Oct in London, the Gulf and India (scheduled 19 Oct in Business Suite) | Keep Ekadashi by your own sunrise. This week it falls on 2 dates, and both are right. | ads/social/posts/2026-10-21/card.png | none in the post; the Page Sign up button |
| 2026-10-22 | 05:00 | Ghat: the Godavari at Ram Kund, Nashik, and its older name Gautami (scheduled 19 Oct in Business Suite, a reel) | Meet the Godavari by its older name: Gautami. The sage Gautama brought the river down from Brahmagiri, above Trimbakeshwar, through Shiva's intercession. When the river is invoked, Gautami is still the name people use. | ads/social/posts/2026-10-22/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-23 | 05:00 | Patra: Send the Ganga home, the Sankalp Patra beside the headline (scheduled 19 Oct in Business Suite) | Send the Ganga home. Every morning you sit, the press pulls a Sankalp Patra for you. | ads/social/posts/2026-10-23/card.png | none in the post; the Page Sign up button |
| 2026-10-24 | 05:00 | Hindi: Kartik snan begins Tuesday 27 October (scheduled 19 Oct in Business Suite) | कार्तिक स्नान मंगलवार, २७ अक्टूबर से शुरू होता है और कार्तिक पूर्णिमा, २४ नवंबर तक चलता है। | ads/social/posts/2026-10-24/card.png | none in the post; the Page Sign up button |
| 2026-10-25 | 05:00 | Date: Sharad Purnima tonight, the bathing morning after (scheduled 19 Oct in Business Suite, a reel) | Set out the kheer tonight. It is Sharad Purnima, the first clear full moon after the rains. | ads/social/posts/2026-10-25/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-26 | 05:00 | Date: Kartik snan starts tomorrow, 29 mornings (scheduled 19 Oct in Business Suite, a reel) | Start today, and your first Kartik morning is ready when you wake. Kartik snan begins tomorrow, Tuesday 27 October, and runs 29 mornings to Kartik Purnima on 24 November. | ads/social/posts/2026-10-26/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-27 | 05:00 | Date: Kartik snan, day 1 (scheduled 19 Oct in Business Suite, a reel) | Do your first Kartik snan today! | ads/social/posts/2026-10-27/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-28 | 05:00 | Ghat: the Triveni Sangam, two rivers seen and a third held in faith (scheduled 19 Oct in Business Suite, a reel) | Look for the line at Prayagraj. The Ganga arrives from the north and the Yamuna from the west, and for a stretch they run side by side: the Yamuna darker and slower, the Ganga paler and quicker. | ads/social/posts/2026-10-28/video.mp4 | none in the post; the Page Sign up button |
| 2026-10-29 | 05:00 | Kartik custom: deep daan, the lamp at dusk (scheduled 19 Oct in Business Suite) | Keep both hours of Kartik. Dawn is for the snan. Dusk is for the lamp. | ads/social/posts/2026-10-29/card.png | none in the post; the Page Sign up button |
| 2026-10-30 | 05:00 | Patra: what the sheet carries, line by line (scheduled 19 Oct in Business Suite) | Make your first Sankalp Patra this morning. Here is what it carries. | ads/social/posts/2026-10-30/card.png | none in the post; the Page Sign up button |
| 2026-10-31 | 05:00 | Hindi: the Shipra at Ram Ghat, Ujjain, the city that reckons time (scheduled 19 Oct in Business Suite) | उज्जैन अवंतिका है, सात मोक्षपुरियों में से एक। यहाँ के अधिष्ठाता महाकाल हैं, स्वयं काल के रूप में शिव, और महाकालेश्वर ज्योतिर्लिंग रामघाट से थोड़ी ही दूरी पर है। | ads/social/posts/2026-10-31/card.png | none in the post; the Page Sign up button |
| 2026-11-01 | 05:00 | Practice: the breath, 4 in and 6 out; US and Canadian clocks went back (scheduled 19 Oct in Business Suite, a reel) | Breathe with the river. 45 seconds of every snan belong to the breath. | ads/social/posts/2026-11-01/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-02 | 05:00 | River: the Kaveri's three names, Lopamudra, Ponni, Kaveri (Kartik day 7) (scheduled 19 Oct in Business Suite) | Know the Kaveri by all 3 of its names. | ads/social/posts/2026-11-02/card.png | none in the post; the Page Sign up button |
| 2026-11-03 | 05:00 | Panchang: Toronto and Har Ki Pauri, same morning, two clocks (scheduled 19 Oct in Business Suite) | Read the same morning on 2 clocks. | ads/social/posts/2026-11-03/card.png | none in the post; the Page Sign up button |
| 2026-11-04 | 05:00 | Date: Rama Ekadashi, 4 Nov in the Americas and London, 5 Nov in the Gulf and India; Diwali in 4 days (scheduled 19 Oct in Business Suite) | Keep Rama Ekadashi, the last Ekadashi before Diwali. By your own sunrise it falls today in New York, Toronto, Houston and London. In Dubai, Singapore, Sydney and India it falls tomorrow, Thursday 5 November. | ads/social/posts/2026-11-04/card.png | none in the post; the Page Sign up button |
| 2026-11-05 | 05:00 | Calendar: Diwali week as the panchang sets it in India (scheduled 19 Oct in Business Suite, a reel) | Plan Diwali week. Here it is as the panchang sets it in India: | ads/social/posts/2026-11-05/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-06 | 05:00 | Patra: Send Diwali home, three sheets in one week (scheduled 19 Oct in Business Suite, a reel) | Send the family a morning with the river this Diwali. | ads/social/posts/2026-11-06/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-07 | 05:00 | Hindi: Naraka Chaturdashi tomorrow, the abhyanga snan before sunrise (scheduled 19 Oct in Business Suite) | कल, रविवार ८ नवंबर, नरक चतुर्दशी है: दीपावली की अमावस्या से पहले की तिथि, जिसे छोटी दिवाली भी कहते हैं। | ads/social/posts/2026-11-07/card.png | none in the post; the Page Sign up button |
| 2026-11-08 | 05:00 | Date: Naraka Chaturdashi this morning, Lakshmi puja tonight (Kartik day 13) (scheduled 19 Oct in Business Suite, a reel) | Shubh Deepavali. | ads/social/posts/2026-11-08/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-09 | 05:00 | Date: Somvati Amavasya, the Diwali new moon on a Monday (Kartik day 14) (scheduled 19 Oct in Business Suite, a reel) | Sit with the Ganga on Somvati Amavasya. A new moon on a Monday carries that name, and this one is the Diwali new moon. | ads/social/posts/2026-11-09/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-10 | 05:00 | Ghat: the Yamuna at Vishram Ghat, Yam Dwitiya tomorrow (scheduled 7 Nov in Business Suite, a reel) | Put your brother's or sister's name on tomorrow's Patra. Wednesday 11 November is Yam Dwitiya, the day much of India keeps as Bhai Dooj. | ads/social/posts/2026-11-10/video.mp4 | none in the post; the Page Sign up button |
| 2026-11-11 | 05:00 | Date: Yam Dwitiya, Bhai Dooj, at the Yamuna in Mathura (scheduled 19 Oct in Business Suite) | Today is Yam Dwitiya, Bhai Dooj. | ads/social/posts/2026-11-11/card.png | none in the post; the Page Sign up button |
| 2026-11-12 | 05:00 | Calendar: Chhath, the four days (Kartik day 17) (scheduled 19 Oct in Business Suite) | Get ready for Chhath. It begins tomorrow. | ads/social/posts/2026-11-12/card.png | none in the post; the Page Sign up button |
| 2026-11-13 | 05:00 | Price: 12 Kartik mornings left, eleven mornings for eleven (scheduled 19 Oct in Business Suite) | Start today: 12 mornings of Kartik are left, to Kartik Purnima on Tuesday 24 November. | ads/social/posts/2026-11-13/card.png | none in the post; the Page Sign up button |
| 2026-12-03 | 05:00 | Calendar: Ekadashi tomorrow, Fri 4 Dec in every diaspora city; Vaikuntha Ekadashi Sun 20 Dec (scheduled 2 Dec in Business Suite) | Keep Ekadashi tomorrow, Friday 4 December. | ads/social/posts/2026-12-03/card.png | none in the post; the Page Sign up button |
| 2026-12-04 | 05:00 | Date: Ekadashi today, Fri 4 Dec, the family on this morning's Patra (scheduled 2 Dec in Business Suite) | Keep Ekadashi today, Friday 4 December. | ads/social/posts/2026-12-04/card.png | none in the post; the Page Sign up button |
| 2026-12-05 | 05:00 | Hindi: the Godavari at Ram Kund, Nashik, by its older name Gautami (scheduled 2 Dec in Business Suite) | गोदावरी को उनके पुराने नाम से जानिए: गौतमी। | ads/social/posts/2026-12-05/card.png | none in the post; the Page Sign up button |
| 2026-12-06 | 05:00 | Practice: the stillness, 60 seconds near black over the night river (scheduled 3 Dec in Business Suite) | Sit still for 60 seconds. That is the fourth part of every snan. | ads/social/posts/2026-12-06/card.png | none in the post; the Page Sign up button |
| 2026-12-07 | 05:00 | Calendar: Amavasya tomorrow, Tue 8 Dec by the sunrise at Har Ki Pauri (scheduled 4 Dec in Business Suite) | Mark tomorrow: Amavasya, Tuesday 8 December, by the sunrise at Har Ki Pauri. | ads/social/posts/2026-12-07/card.png | none in the post; the Page Sign up button |
| 2026-12-08 | 05:00 | Date: Amavasya today, remembrance in your own sankalp (scheduled 7 Dec in Business Suite) | Remember your own today. It is Amavasya, the dark moon, the day each month set aside for the departed. | ads/social/posts/2026-12-08/card.png | none in the post; the Page Sign up button |
| 2026-12-09 | 05:00 | Price: 11 mornings from Thu 10 Dec end on Vaikuntha Ekadashi, Sun 20 Dec (scheduled 7 Dec in Business Suite) | Count 11 mornings from tomorrow, Thursday 10 December. The 11th is Vaikuntha Ekadashi, Sunday 20 December. | ads/social/posts/2026-12-09/card.png | none in the post; the Page Sign up button |
| 2026-12-10 | 05:00 | Ghat: the Kaveri, Talakaveri to Srirangam, the Vaikuntha Ekadashi of the south, 10 days on (scheduled 7 Dec in Business Suite) | Follow the Kaveri from its first spring. It rises in a temple tank on Brahmagiri, in Kodagu, goes underground almost at once and comes up again at Bhagamandala. | ads/social/posts/2026-12-10/card.png | none in the post; the Page Sign up button |
| 2026-12-11 | 05:00 | Patra: the morning badge, from the second morning on; Vaikuntha Ekadashi 9 days on (scheduled 11 Dec in Business Suite) | Count your mornings on the sheet. From the second morning on, your Sankalp Patra carries a badge: 2nd morning, 7th morning, 11th morning. | ads/social/posts/2026-12-11/card.png | none in the post; the Page Sign up button |
| 2026-12-12 | 05:00 | Hindi: Vaikuntha Ekadashi, Mokshada Ekadashi and Gita Jayanti, Sun 20 Dec, 8 days on (scheduled 11 Dec in Business Suite) | तैयारी कीजिए: वैकुंठ एकादशी रविवार, २० दिसंबर को है, आज से ८ दिन बाद। | ads/social/posts/2026-12-12/card.png | none in the post; the Page Sign up button |
| 2026-12-13 | 05:00 | Practice: the breath, 4 seconds up and 6 down; Vaikuntha Ekadashi 7 days on (scheduled 11 Dec in Business Suite) | Breathe with the river this morning. The breath is 45 seconds of every snan. | ads/social/posts/2026-12-13/card.png | none in the post; the Page Sign up button |
| 2026-12-14 | 05:00 | River: the Shipra at Ram Ghat, Ujjain, the river of the Simhastha; Vaikuntha Ekadashi 6 days on (written and scheduled 11 Dec in Business Suite) | Know the Shipra by its Kumbh. Tradition places Ujjain among the 4 sites where a drop of the amrit fell. | ads/social/posts/2026-12-14/card.png | none in the post; the Page Sign up button |
| 2026-12-15 | 05:00 | River: the Triveni Sangam at Prayagraj, the line between the Ganga and the Yamuna, the winter sands; Vaikuntha Ekadashi 5 days on (written and scheduled 12 Dec in Business Suite) | See the line at Prayagraj. The Ganga arrives from the north and the Yamuna from the west, and for a stretch the 2 run side by side before they mix: the Yamuna darker and slower, the Ganga paler and quicker. | ads/social/posts/2026-12-15/card.png | none in the post; the Page Sign up button |
| 2026-12-16 | 05:00 | Date: Sankranti, the sun entered Dhanu at 10:30 IST, Wed 16 Dec; Vaikuntha Ekadashi 4 days on (written and scheduled 13 Dec in Business Suite) | Mark the sankranti. Today, Wednesday 16 December, the sun crossed into Dhanu at 10:30 IST: midnight in New York and Toronto, 05:00 in London, 09:00 in Dubai. | ads/social/posts/2026-12-16/card.png | none in the post; the Page Sign up button |
| 2026-12-17 | 05:00 | Calendar: Vaikuntha Ekadashi, Sun 20 Dec, 3 days on, Mokshada Ekadashi and Gita Jayanti, kept at 3 waters (written and scheduled 14 Dec in Business Suite) | Mark Sunday 20 December: Vaikuntha Ekadashi, 3 days from today, by the sunrise at Har Ki Pauri. | ads/social/posts/2026-12-17/card.png | none in the post; the Page Sign up button |
| 2026-12-18 | 05:00 | Patra: the 2 clocks and the distance, your zone and IST on one sheet; Vaikuntha Ekadashi 2 days on (written and scheduled 15 Dec in Business Suite) | Read 2 clocks on your sheet. Every Sankalp Patra carries the time of your snan twice: in your own zone and in IST. | ads/social/posts/2026-12-18/card.png | none in the post; the Page Sign up button |
| 2026-12-19 | 05:00 | Hindi: Vaikuntha Ekadashi tomorrow, Sun 20 Dec, the Brahma muhurat at Har Ki Pauri and in 4 cities (written and scheduled 16 Dec in Business Suite) | कल, रविवार २० दिसंबर, वैकुंठ एकादशी है: मार्गशीर्ष शुक्ल पक्ष की एकादशी। | ads/social/posts/2026-12-19/card.png | none in the post; the Page Sign up button |
| 2026-12-20 | 05:00 | Date: Vaikuntha Ekadashi today, Sun 20 Dec, Mokshada Ekadashi and Gita Jayanti, the Brahma muhurat at Har Ki Pauri and in 4 cities (scheduled 19 Dec in Business Suite) | Keep Vaikuntha Ekadashi today, Sunday 20 December. One morning carries 3 names: Vaikuntha Ekadashi in the south, Mokshada Ekadashi and Gita Jayanti in the north. | ads/social/posts/2026-12-20/card.png | none in the post; the Page Sign up button |
| 2026-12-21 | 05:00 | Date: Vaikunta Dvadashi, Mon 21 Dec, the morning after; the fast broken, the Chakrasnanam at Tirumala (scheduled 19 Dec in Business Suite) | Break the fast this morning. Today, Monday 21 December, is dvadashi, the morning after Vaikuntha Ekadashi. | ads/social/posts/2026-12-21/card.png | none in the post; the Page Sign up button |
| 2026-12-22 | 05:00 | Calendar: Purnima tomorrow, Wed 23 Dec by the sunrise at Har Ki Pauri, kept at all 6 waters (written and scheduled 19 Dec in Business Suite) | Mark tomorrow: Purnima, Wednesday 23 December, by the sunrise at Har Ki Pauri. | ads/social/posts/2026-12-22/card.png | none in the post; the Page Sign up button |
| 2026-12-23 | 05:00 | Date: Purnima today, Wed 23 Dec, the quiet Purnimas that make a practice regular; the next on Fri 22 Jan (written and scheduled 20 Dec in Business Suite) | Keep Purnima today, Wednesday 23 December, by the sunrise at Har Ki Pauri. It is the 15th tithi of the waxing fortnight, the night the moon stands full. | ads/social/posts/2026-12-23/card.png | none in the post; the Page Sign up button |
| 2026-12-24 | 05:00 | Calendar: Makar Sankranti, Fri 15 Jan 2027, 22 days on; the crossing at 9:15 PM IST on the 14th, the Brahma muhurat at 2 waters and in 4 cities (written and scheduled 21 Dec in Business Suite) | Mark Friday 15 January: Makar Sankranti, 22 days from today. The sun turns north. | ads/social/posts/2026-12-24/card.png | none in the post; the Page Sign up button |
| 2026-12-25 | 05:00 | Patra: free every morning, the snan and the sheet, with one chosen prayer; Makar Sankranti 21 days on (written and scheduled 22 Dec in Business Suite) | Send this morning home, free. Every snan ends with a Sankalp Patra: the family's names, one per line, the river as it ran, the tithi and the hour. | ads/social/posts/2026-12-25/card.png | none in the post; the Page Sign up button |
| 2026-12-26 | 05:00 | Hindi: the Yamuna at Vishram Ghat, Mathura, Krishna's own river, the parikrama of the ghats; Makar Sankranti 20 days on (written and scheduled 23 Dec in Business Suite) | विश्राम घाट पर ठहरिए। ब्रज की परंपरा है कि कंस-वध के बाद कृष्ण ने मथुरा के इसी घाट पर विश्राम किया था। | ads/social/posts/2026-12-26/card.png | none in the post; the Page Sign up button |
| 2026-12-27 | 05:00 | Practice: the reading, the first 15 seconds, today's flow against this week of the year since 1997; Makar Sankranti 19 days on (written and scheduled 24 Dec in Business Suite) | Give your first 15 seconds to the river. Every snan opens with the reading: the flow, as it runs today. | ads/social/posts/2026-12-27/card.png | none in the post; the Page Sign up button |
| 2026-12-28 | 05:00 | River: the Ganga at Har Ki Pauri, where it leaves the hills, Brahmakund and the amrit; Makar Sankranti opens the Haridwar Kumbh 2027, 18 days on (written and scheduled 25 Dec in Business Suite) | Meet the Ganga where it leaves the hills. At Haridwar the river comes out onto the plain, a long way down from Gaumukh. | ads/social/posts/2026-12-28/card.png | none in the post; the Page Sign up button |
| 2026-12-29 | 05:00 | Panchang: Brahma muhurat tomorrow, Wed 30 Dec, in Houston, Chicago, San Jose, Leicester and Singapore; Makar Sankranti 17 days on (written and scheduled 26 Dec in Business Suite) | Set your alarm for tomorrow's Brahma muhurat: the hour before dawn, kept by tradition for prayer, study and the morning snan. | ads/social/posts/2026-12-29/card.png | none in the post; the Page Sign up button |
| 2026-12-30 | 05:00 | Ghat: the Triveni Sangam at Prayagraj, the city of tents on the winter sands, kalpavas from Paush Purnima; Makar Sankranti opens the Magh Mela, 16 days on (written and scheduled 27 Dec in Business Suite) | Watch the sands at Prayagraj. In winter the Ganga and the Yamuna fall back and leave a plain of sand between them, and a city of tents goes up on it. | ads/social/posts/2026-12-30/card.png | none in the post; the Page Sign up button |
| 2026-12-31 | 05:00 | Calendar: the snan days of January 2027, Ekadashi on Sun 3 Jan to Magh Snan from Sat 23 Jan; Makar Sankranti 15 days on (written 28 Dec, scheduled 29 Dec in Business Suite) | Write January's snan days on the family calendar. 2027 opens with 5 of them, by the sunrise at Har Ki Pauri. | ads/social/posts/2026-12-31/card.png | none in the post; the Page Sign up button |
| 2027-01-01 | 05:00 | Patra: the first sheet of 2027, a sankalp for the year; Ekadashi on Sun 3 Jan, Makar Sankranti 14 days on (written and scheduled 29 Dec in Business Suite) | Send home the first Sankalp Patra of 2027. It carries today's date, the family's names, one per line, the river as it runs this morning, the tithi and the hour. | ads/social/posts/2027-01-01/card.png | none in the post; the Page Sign up button |
| 2027-01-02 | 05:00 | Hindi: the first Ekadashi of 2027 by your own sunrise, Sat 2 Jan in New York and Toronto, Sun 3 Jan in London, Dubai and at Har Ki Pauri, the Brahma muhurat in each; Makar Sankranti 13 days on (written and scheduled 30 Dec in Business Suite) | साल की पहली एकादशी अपने सूर्योदय से रखिए। इस बार यह २ तारीख़ों पर है, और दोनों सही हैं। | ads/social/posts/2027-01-02/card.png | none in the post; the Page Sign up button |
| 2027-01-03 | 05:00 | Date: Ekadashi today, Sun 3 Jan, at Har Ki Pauri, London, Dubai, Singapore and Sydney, dvadashi in New York, Toronto and Houston; the next on Tue 19 Jan, Makar Sankranti 12 days on (written and scheduled 31 Dec in Business Suite) | Keep the first Ekadashi of 2027 today, Sunday 3 January, by the sunrise at Har Ki Pauri. | ads/social/posts/2027-01-03/card.png | none in the post; the Page Sign up button |
| 2027-01-04 | 05:00 | River: the Godavari and its Kumbh, the Simhastha at Nashik and Trimbakeshwar, open since 31 Oct 2026, the first Amrit Snan on Mon 2 Aug 2027; Amavasya 3 days on (written and scheduled 1 Jan in Business Suite) | Follow the Godavari through its Kumbh year. The Simhastha is kept at Nashik and Trimbakeshwar when Jupiter stands in Simha, about once in 12 years. | ads/social/posts/2027-01-04/card.png | none in the post; the Page Sign up button |
| 2027-01-05 | 05:00 | Panchang: Amavasya on Thu 7 Jan by each city's own sunrise, the Brahma muhurat in Edison, Toronto, Vancouver, Birmingham and Abu Dhabi; Makar Sankranti 10 days on (written and scheduled 2 Jan in Business Suite) | Set your alarm for Amavasya: Thursday 7 January, 2 days from today. | ads/social/posts/2027-01-05/card.png | none in the post; the Page Sign up button |
| 2026-12-04 | 02:20, published by hand | Launch: Snanify is on the App Store, free (the showcase video and the 10 store screenshots in one post) | Snanify is on the App Store: the best punya snan, panchang and muhurat app worldwide. Free to download, free to use. | ads/showcase/out/snanify-showcase-en.mp4 and apps/mobile/store/screens/out/en/01 to 10 (see ads/social/posts/2026-12-04-ios-app/media.md) | https://apps.apple.com/app/id6842399246 (the first of December's 2 free link posts) |
