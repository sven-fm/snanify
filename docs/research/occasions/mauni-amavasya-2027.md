# Mauni Amavasya 2027: research for the long read

**Repo slug:** `mauni-amavasya-2027`. **Repo date:** Saturday 6 February 2027, the amavasya tithi at sunrise (matched against Drik Panchang, Magha Amavasya 6 February, in `docs/panchang-check.md`). **Ghats in the repo:** Triveni Prayagraj, Ganga Haridwar, Shipra Ujjain. **Rule:** tithi 30, krishna paksha, amanta Pausha (the purnimanta Magha), `udaya`.

**Where the web disagrees with the repo.**
- No disagreement on the date: Haridwar Kumbh list, Magh Mela listings and panchang portals all give 6 February 2027.
- The repo's `about` says that in a Kumbh year Mauni Amavasya is the day the akharas process. True for Prayagraj (2025). In **Haridwar's 2027 Ardh Kumbh** it is an ordinary bathing day, not an amrit snan: the three amrit snans are 6 March, 8 March and 14 April (Outlook India, 28 Nov 2025). The page should not imply an akhara procession at Haridwar on 6 February 2027.
- Web portals print the tithi with differing start and end times (city and rounding). Use the repo's own times only.

## 1. Facts with sources

**Origin and texts**
1. Magha is the month of the dawn bath in the Padma Purana's Magha chapter, which tells people to bathe every morning of Magha in water outside the house. Source: Padma Purana, Uttara Khanda, ch. 125 (https://www.wisdomlib.org/hinduism/book/the-padma-purana/d/doc365704.html).
2. The same chapter sets three days of Magha bathing against ten years of restraint at Pushkara, Kurukshetra, Prayaga and other tirthas. Source: Padma Purana, Uttara Khanda, ch. 125 (wisdomlib).
3. The Padma Purana's Magha chapter does not name the amavasya itself; the special standing of this new moon comes from living usage and later digests. Source: wisdomlib reading of ch. 125 (above); repo `textualBasis` ("a citable edition and passage is still to be added").
4. In the Mahabharata, ten thousand and thirty million tirthas are said to come to Prayaga in Magha, and the one who bathes there in Magha with restraint is praised. Source: Mahabharata, Anushasana Parva, Ganguli tr., Section XXV (https://www.gutenberg.org/ebooks/15477).
5. Pulastya's tirtha list in the Vana Parva calls Prayaga the foremost of tirthas and describes the Yamuna, daughter of the sun, joining the Ganga there. Source: Mahabharata, Vana Parva, Ganguli tr., Section LXXXV (https://www.gutenberg.org/ebooks/11894).
6. The Matsya Purana gives ten chapters (103 to 112) to Prayaga's greatness, told by Markandeya to a grieving Yudhishthira and relayed by Nandikeshvara. Source: Purana Bulletin study of the Matsya Prayaga-mahatmya (https://www.wisdomlib.org/hinduism/compilation/purana-bulletin/d/doc1456750.html).
7. The Matsya section counts a bath thrice in Magha at Prayaga as equal to a gift of a hundred thousand cows. Source: same Purana Bulletin study (chapter within 103 to 112 unverified).
8. The name is from mauna, silence: those who keep the day stay silent from waking until the snan is done. Source: repo `about`; Drik Panchang 2027 page mentions the one-day silent fast (https://www.drikpanchang.com/amavasya/maghi/mauni-amavasya-date-time.html?year=2027). Origin text unverified.

**How the date is fixed**
9. The day is the one on which the amavasya tithi is running at sunrise at the ghat. Source: repo rule, `muhurat.json`.
10. Northern purnimanta calendars call this Magha Amavasya; the amanta month the resolver files it under is Pausha. Same moment, two month names. Source: repo `rule.masa` and the note in `docs/panchang-check.md` ("Twenty-two more dated pages").
11. Where an amavasya spans two sunrises, Drik lists both and the sunrise day is the one kept; the repo takes the second. Source: `docs/panchang-check.md`, "Amavasya".
12. Because the tithi ends at a fixed instant worldwide, a reader abroad may find the tithi on a different civil date in their own zone; the bath is fixed by the ghat's sunrise. Source: `docs/panchang-check.md` line on tithi ends not depending on place.

**Prayagraj (the Sangam)**
13. Mauni Amavasya is the principal bathing day of the Magh Mela. Source: repo `rivers.ts` (triveni-prayagraj); Bhakti Bharat Magh Mela calendar (https://www.bhaktibharat.com/en/festival/magh-mela).
14. In 2026 the day fell on 18 January and was the third and largest bath of the mela. Source: All India Radio, 3 Jan 2026 (https://www.newsonair.gov.in/magh-mela-begins-at-prayagraj-sangam-with-paush-purnima-holy-bath).
15. In 2026 more than 3.15 crore people had bathed by noon, per PTI; the divisional commissioner said three crore. Source: ThePrint/PTI (https://theprint.in/india/up-3-15-crore-devotees-take-holy-dip-on-mauni-amavasya-at-sangam/2830261).
16. In 2026 officials described bathing ghats stretching over three and a half kilometres. Source: same PTI report (via search summary; page 403 to fetch).
17. In 2026 the mela area covered 800 hectares in seven sectors with about 400 CCTV cameras and 17 police stations. Source: All India Radio, 3 Jan 2026 (above).
18. In the 2025 Maha Kumbh a pre-dawn crush at the Sangam on Mauni Amavasya, 29 January, killed 30 people, and a judicial commission was named. Source: Tribune India (https://www.tribuneindia.com/news/uttar-pradesh/maha-kumbh-stampede-30-dead-60-injured-say-up-police); Scroll (https://scroll.in/latest/1078556/uttar-pradesh-government-orders-judicial-probe-into-maha-kumbh-stampede).
19. The point where the two rivers meet is reached by boat; the dip is taken in the stream. Source: repo `rivers.ts` (triveni-prayagraj).
20. Kalpavasis living on the sands through Magha bathe at first light every day; Mauni Amavasya is the fullest of those mornings. Source: repo `rivers.ts`; Incredible India Magh Mela 2027 page (kalpavas, about a month in camps).
21. Pind daan and tarpan at Prayagraj are conducted by the Prayagwal purohits, a right held by descent. Source: repo `rivers.ts`.

**Haridwar**
22. Mauni Amavasya, 6 February 2027, is the second of the ten bathing days of the Haridwar Kumbh 2027, not an amrit snan. Source: Outlook India, 28 Nov 2025 (https://www.outlookindia.com/announcements/haridwar-kumbh-2027-cm-dhami-meets-saints-announces-key-bathing-dates); Telangana Today/PTI (https://telanganatoday.com/ardh-kumbh-2027-in-haridwar-to-feature-10-bathing-festivals).
23. Har Ki Pauri, at Brahmakund, takes the dawn dip and tarpan; Shri Ganga Sabha keeps the steps. Source: repo `rivers.ts` (ganga-haridwar).
24. Telangana Today reported crowds at Haridwar, Varanasi and Prayagraj on a past Mauni Amavasya. Source: https://telanganatoday.com/devotees-throng-haridwar-varanasi-prayagraj-to-take-holy-dip-on-mauni-amavasya.

**Ujjain**
25. At Ujjain devotees bathe in the Shipra at Ram Ghat and Mangalnath Ghat on Mauni Amavasya and perform rites for ancestors, with charity. Source: LatestLY/ANI (https://www.latestly.com/agency-news/india-news-mp-special-bhasma-aarti-performed-at-mahakaleshwar-temple-in-ujjain-on-mauni-amavasya-devotees-take-holy-dip-in-kshipra-river-6601396.html).
26. A special Bhasma Aarti was held at Mahakaleshwar on the same Mauni Amavasya. Source: same ANI report.
27. Lakhs bathed in rivers across Madhya Pradesh on Mauni Amavasya 2025. Source: Deccan Herald (https://www.deccanherald.com/india/madhya-pradesh/lakhs-take-holy-dip-in-rivers-across-madhya-pradesh-on-mauni-amavasya-3377968).

**Other waters (not on the repo list)**
28. Mathura's Vishram, Prayag, Askunda and Dauji ghats saw large crowds on Mauni Amavasya 2020. Source: Drik Panchang news (https://news.drikpanchang.com/2020/01/holy-dip-in-yamuna-on-mauni-amavasya.html). Mathura is not on the repo's list for this day; flag to the owner.

**At home and abroad**
29. Silence until the bath, a dip or a bath at home, tarpan for ancestors and gifts of sesame, food and warm clothes are the customary acts. Source: ANI Ujjain report (ancestors, charity); Padma Purana ch. 125 (sesame gift after the Magha bath). Warm clothes: unsourced, keep general.
30. The free practice can be done anywhere: the Padma Purana's Magha chapter speaks of bathing in water outside the house, not only at a tirtha. Source: Padma Purana, Uttara Khanda, ch. 125 (wisdomlib).

## 2. Search language

From Google autocomplete, December 2026:

- mauni amavasya 2027
- mauni amavasya 2027 date
- mauni amavasya 2027 date and time
- mauni amavasya 2027 mein kab hai
- mauni amavasya 2027 mein kab padega
- 2027 mein mauni amavasya kab hai
- mauni amavasya kab hai
- mauni amavasya january 2027
- magh mauni amavasya 2027
- mauni amavasya snan 2027
- mauni amavasya snan muhurat
- mauni amavasya snan time
- mauni amavasya snan ka shubh muhurt
- mauni amavasya snan prayagraj
- mauni amavasya snan ka mahatva
- मौनी अमावस्या 2027
- मौनी अमावस्या 2027 में कब है
- मौनी अमावस्या कब है
- मौनी अमावस्या का महत्व
- मौनी अमावस्या स्नान
- मौनी अमावस्या कब मनाई जाती है
- magh mela 2027 snan date
- haridwar kumbh 2027 snan dates

## 3. What the top results lack

1. Drik's page is about 200 to 250 words, set to New Delhi, with no ghat named and no source for its claims.
2. Nobody separates Prayagraj's day (the mela's biggest) from Haridwar's 2027 Kumbh list, where it is an ordinary snan day.
3. No page gives the brahma muhurat at the Sangam and the same window in London, Dubai or Toronto.
4. None cites the Mahabharata or Padma Purana passages by section; most repeat the same unsourced lines.
5. None carries practical crowd sense from the 2025 and 2026 figures for someone planning to go, or a home practice for someone who cannot.

## 4. Do not use

- "The Ganga turns to nectar (amrit) on Mauni Amavasya." On Drik and many portals; no text traced.
- "Manu, the first man, was born on this day" (the usual etymology from Manu). Repeated widely; no source traced.
- "Silence on this day gives siddhi / the bath gives moksha / washes the sins of many births." Outcome claims; never in the site's voice.
- Crowd totals such as "15 crore" (Deccan Herald headline from an earlier year) or any figure without its year and its counting body.
- "Triveni yog" and similar astrological rarity claims (Daily Pioneer 2025) unless a panchang source is named.
- Any implication of an akhara procession at Haridwar on 6 February 2027.
