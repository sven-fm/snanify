# Makar Sankranti 2027: research for the long read

**Repo slug:** `makar-sankranti-2027`. **Repo date:** Friday 15 January 2027; the sun enters sidereal Makara at 21:15 IST on 14 January, after sunset, so the bathing morning is the 15th (`docs/panchang-check.md`, matched against Drik Panchang 21:14 IST). **Ghats in the repo:** all six (Triveni Prayagraj, Ganga Haridwar, Godavari Nashik, Shipra Ujjain, Yamuna Mathura, Kaveri Talakaveri). **Rule:** solar ingress, `dayResolution: instant`.

**Where the web disagrees with the repo.**
- The Uttarakhand government's Haridwar Kumbh 2027 list gives **14 January 2027** for Makar Sankranti (Outlook India, 28 Nov 2025; Telangana Today/PTI, 15 Apr 2026). The repo and Drik give 15 January. The page should say both are in use: the crossing is the evening of the 14th, and the morning after is the sunrise rule.
- Magh Mela 2027 listings (Incredible India; Bhakti Bharat) open the mela on 15 January, agreeing with the repo.
- In 2026 the Prayagraj mela administration counted bathers on both 14 and 15 January, naming those "who traditionally observe 14 January" (ThePrint/PTI, 14 Jan 2026). Split observance is real and recurrent.

## 1. Facts with sources

**Origin and texts**
1. Bhishma, on his bed of arrows, waits for the sun to turn north before he gives up his body. Source: Mahabharata, Anushasana Parva, Ganguli tr., Section CLXVI (https://www.gutenberg.org/ebooks/15477).
2. When Yudhishthira returns, Bhishma says the sun has begun its northward course, that he has lain there fifty-eight nights, and that the lunar month of Magha has come, in its bright fortnight. Source: Mahabharata, Anushasana Parva, Ganguli tr., Section CLXVII (https://www.gutenberg.org/ebooks/15477).
3. So the text places Bhishma's death in the bright half of Magha after the turn north, not on the sankranti itself. Source: same passage, Section CLXVII; read with item 2. (The link to Bhishma Ashtami, Magha Shukla Ashtami, is the usual reading but was not separately sourced here.)
4. The Gita names the six months of the sun's northern course (uttarayana) as the path of light for those who depart. Source: Bhagavad Gita 8.24 (Mahabharata, Bhishma Parva).
5. The Anushasana Parva advises giving lamps during the sun's northward course, calling the southern course a dark period. Source: Mahabharata, Anushasana Parva, Ganguli tr., Section XCVIII (https://www.gutenberg.org/ebooks/15477).
6. The Padma Purana's Magha chapter says the bath is best when the sun is in Makara (Capricorn) and praises the gift of sesame with jaggery after the Magha bath. Source: Padma Purana, Uttara Khanda, ch. 125, "The Importance of Magha as told by Bhrigu" (https://www.wisdomlib.org/hinduism/book/the-padma-purana/d/doc365704.html).
7. The same chapter calls sesame the foremost of grains to give. Source: Padma Purana, Uttara Khanda, ch. 125 (wisdomlib, as above).
8. Makar Sankranti snan and daan rules, and the punya kaal, are set out in the nibandha (digest) literature on time, and the authorities differ on the window. Source: repo `textualBasis` for this occasion; specific nibandha and passage still unverified.

**How the date is fixed**
9. The day follows the sun, not the moon: it is the sidereal ingress of the sun into Makara. Source: repo rule `solar-ingress`, `src/content/data/muhurat.json`.
10. In 2027 the crossing is at 21:15 IST on 14 January; because it falls after sunset, the punya kaal and the bath move to the next sunrise. Source: `docs/panchang-check.md`; Drik Panchang 2027 page (https://www.drikpanchang.com/sankranti/makar-sankranti-date-time.html?year=2027).
11. In 2028 the crossing is at 03:27 IST on 15 January, before sunrise, so that year the day is the 15th by both reckonings. Source: `docs/panchang-check.md`.
12. Makar Sankranti is not the winter solstice; the gap comes from precession, and the tropical zodiac shifts about one degree in 72 years. Source: IMSc note "Seasons in the Sun" (https://www.imsc.res.in/~indu/JM/2024/MarApr/Kamal/cals.txt); Wikipedia, Uttarayan.
13. Drik Panchang gives 9 January for Makar Sankranti in 1600 and 23 January in 2600, showing the slow drift. Source: https://www.drikpanchang.com/sankranti/info/makar-sankranti.html.
14. The ayanamsa the site uses is 24.227 degrees in 2026, refitted to match Drik's printed Lahiri values; an error of 38 arcseconds had put every sankranti fifteen minutes early. Source: `docs/panchang-check.md`.
15. Almanacs differ on 14 versus 15 January because the crossing moment lands near sunset or after it, and because some print the civil date of the instant and others the next sunrise. Source: Drik 2027 page (rule stated there); Uttarakhand list of 14 Jan vs repo 15 Jan (above).

**The six waters**
16. Prayagraj: the Magh Mela 2027 runs 15 January to 6 March 2027 on the Sangam sands. Source: Incredible India, Magh Mela 2027 (https://www.incredibleindia.gov.in/en/festivals-and-events/uttar-pradesh/magh-mela-2027).
17. Prayagraj: in 2026 more than 85 lakh people had bathed at the Sangam by the evening of 14 January, per mela officials. Source: ThePrint/PTI (https://theprint.in/india/magh-mela-over-85-lakh-devotees-take-dip-in-sangam/2827298).
18. Prayagraj: in 2026 about 1.03 crore bathed on Makar Sankranti over the observance, per a PTI report of the later Mauni Amavasya. Source: ThePrint/PTI (https://theprint.in/india/up-3-15-crore-devotees-take-holy-dip-on-mauni-amavasya-at-sangam/2830261). Seen through a search summary (the page returned 403); verify before use.
19. Haridwar: Makar Sankranti is the first of ten bathing days of the Haridwar Kumbh 2027, announced by Chief Minister Pushkar Singh Dhami with the 13 akharas; it is not one of the three amrit snans. Source: Outlook India, 28 Nov 2025 (https://www.outlookindia.com/announcements/haridwar-kumbh-2027-cm-dhami-meets-saints-announces-key-bathing-dates).
20. Haridwar: the mela officer listed the same ten days, with amrit snans on 6 March, 8 March and 14 April 2027. Source: Telangana Today/PTI, 15 Apr 2026 (https://telanganatoday.com/ardh-kumbh-2027-in-haridwar-to-feature-10-bathing-festivals).
21. Haridwar: Har Ki Pauri is kept by Shri Ganga Sabha, which runs the evening aarti. Source: repo `src/content/rivers.ts` (ganga-haridwar).
22. Nashik: the Nashik-Trimbakeshwar Simhastha opened with flag hoisting on 31 October 2026, so Makar Sankranti 2027 at Ram Kund falls inside the Simhastha year; its amrit snans are in August and September 2027. Source: ThePrint/PTI (https://theprint.in/india/simhastha-kumbh-mela-to-begin-in-nashik-trimbakeshwar-on-oct-31-next-year/2643959); Deccan Herald (https://www.deccanherald.com/india/maharashtra/cm-fadnavis-announces-schedule-of-simhastha-kumbh-mela-3567647).
23. Nashik and Maharashtra: families exchange tilgul (sesame and jaggery) with the words "tilgul ghya, god god bola", and married women host haldi-kunku. Source: Free Press Journal (https://www.freepressjournal.in/lifestyle/makar-sankranti-2026-what-is-the-significance-of-til-gud-during-the-sun-festival).
24. Ujjain: at Ram Ghat on the Shipra, the day is kept with a dip, arghya to the sun and gifts to the poor. Source: Free Press Journal (https://www.freepressjournal.in/ujjain/madhya-pradesh-surya-arghya-holy-dip-donations-mark-makar-sankranti-celebrations-in-ujjain).
25. Mathura: Amar Ujala reported Yamuna bathing at Mathura on Makar Sankranti 2026 (headline only indexed). Source: https://www.amarujala.com/uttar-pradesh/mathura/makar-sankranti-earned-merit-by-bathing-in-the-yamuna-river-mathura-news-c-369-1-mt11002-141190-2026-01-15. Weak; ghat not named in what was readable.
26. Talakaveri: the Kaveri's own great day is Tula Sankramana in October, not Makara. Source: repo ghat note, `muhurat.json`. No web source found for a Makar Sankranti gathering at Talakaveri.

**Regional names and neighbours**
27. Tamil Nadu: Thai Pongal falls on the first day of the Tamil month Thai and coincides with Makar Sankranti; Bhogi precedes it and Mattu Pongal honours cattle. Source: Tamil Nadu Tourism (https://www.tamilnadutourism.tn.gov.in/events/pongal-festival).
28. Assam: Magh Bihu (Bhogali Bihu) is a feasting festival; the night before is Uruka, and the day begins with the Meji bonfire. Source: Assam Tourism (https://assamtourism.gov.in/bihu-festival.php); All India Radio (https://newsonair.gov.in/assam-celebrates-magh-bihu).
29. Gujarat: Uttarayan is the kite festival; the state's International Kite Festival has been held in Ahmedabad since 1989 and is listed for 10 to 14 January 2027 at the Sabarmati Riverfront. Source: Gujarat Tourism (https://gujarattourism.com/fair-and-festival/international-kite-festival.html); Incredible India listing.
30. Punjab: Maghi is marked by the Maghi Mela at Sri Muktsar Sahib, remembering the Chali Mukte, with a pre-dawn dip in the sarovar. Source: Incredible India (https://www.incredibleindia.gov.in/en/festivals-and-events/punjab/maghi-mela-sri-muktsar-sahib).
31. West Bengal: Gangasagar Mela on Sagar Island, where the Ganga meets the sea, centres on Makar Sankranti; the 2026 mela ran 10 to 17 January. Source: Millennium Post (https://www.millenniumpost.in/bengal/gangasagar-mela-2026-sets-new-record-with-about-13-cr-pilgrims-644256); Incredible India (https://www.incredibleindia.gov.in/en/festivals-and-events/west-bengal/gangasagar-mela).
32. Kerala: Makaravilakku at Sabarimala is held on Makara Sankranti and closes the Mandala-Makaravilakku season; the Thiruvabharanam ornaments are brought from Pandalam. Source: Deccan Chronicle (https://www.deccanchronicle.com/news/sabarimala-all-set-for-makaravilakku-thiruvabharam-to-reach-by-evening-1930410).
33. Uttar Pradesh: at the Gorakhnath temple in Gorakhpur the day opens a month-long Khichdi Mela, with khichdi offered to Guru Gorakhnath. Source: ThePrint/PTI (https://theprint.in/india/adityanath-offers-khichdi-at-gorakhnath-temple-on-makar-sankranti/2827710).

**Foods and the home**
34. Sesame and jaggery are the food of the day across regions: tilgul in Maharashtra, chikki and undhiyu in Gujarat, khichdi in the Gangetic plain. Source: items 23, 29, 33.
35. Diaspora: Pongal and Sankranti are kept in temple calendars abroad; the Ahmedabad kite festival draws international kite flyers. Source: Gujarat Tourism IKF page (https://ikf.gujarattourism.com/about.html). No sourced diaspora-specific bathing practice found.

## 2. Search language

From Google autocomplete, December 2026 (suggestqueries, en and hi):

- makar sankranti 2027
- makar sankranti 2027 date
- makar sankranti 2027 date and time
- makar sankranti 2027 mein kab hai
- makar sankranti 2027 14 or 15
- makar sankranti kab hai 2027
- makar sankranti kab hai kitne tarikh ko
- makar sankranti 2027 tithi
- makar sankranti punya kaal
- makar sankranti maha punya kaal
- makar sankranti ka punya kaal kya hai
- makar sankranti snan ka samay
- makar sankranti snan in prayagraj
- makar sankranti snan muhurat
- मकर संक्रांति 2027
- मकर संक्रांति 2027 में कब है
- मकर संक्रांति 2027 शुभ मुहूर्त
- मकर संक्रांति 2027 पंचांग
- मकर सक्रांति कब है
- uttarayan 2027 date
- pongal 2027 date tamil nadu
- haridwar kumbh 2027 snan dates
- magh mela 2027 snan date

## 3. What the top results lack

1. Drik Panchang gives the date, punya kaal windows and a "phalam" list in about 300 words, with no story, no river and no source named.
2. Nobody explains plainly why one almanac says 14 and another 15 January, with the crossing time and the after-sunset rule side by side.
3. None shows the six waters together, or that Haridwar's Kumbh list and the Prayagraj mela list differ by a day in 2027.
4. None cites the Bhishma passage by section, or separates the turn north (uttarayana) from Bhishma's actual day in Magha.
5. None gives the time in the reader's own zone for the diaspora, or the next sunrise rule applied to their city.

## 4. Do not use

- "Bhishma died on Makar Sankranti." The Ganguli text puts it in the bright half of Magha after the sun turned north (items 2 and 3).
- "Surya visits his son Shani on this day." Widely repeated; no text or chapter traced.
- "Makar Sankranti is the winter solstice" or "the day the days start getting longer." Astronomically false since the solstice falls in December.
- "Always 14 January." False in 2027 by the sunrise rule; false in many past and future years.
- Any line that the bath washes sins, grants moksha or earns punya in the site's own voice. The Padma Purana and Mahabharata passages may be reported as what the text says, attributed.
- Gangasagar's 1.3 crore and similar totals are government or press estimates; attribute, do not restate as counts of ours.
- "Khichdi tradition dates to the Treta Yuga" (Gorakhpur): tradition only, not history.
