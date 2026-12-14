import type { Lang } from "@/lib/locales";

/* The frame around a long read: the contents, the two data slots and the
   sources. The articles themselves are one file each beside this one. */
export const longReadCopy = {
  en: {
    contents: "On this page",
    updated: "Updated {date}",
    sources: "Sources",
    sourcesNote: "Each paragraph names its sources by number. Dates and times come from our own engine, checked against Drik Panchang.",
    windows: {
      title: "From our data: the morning, place by place",
      place: "Place",
      day: "Morning",
      brahma: "Brahma muhurat",
      range: "{a} to {b}",
      sunrise: "Sunrise",
      tithi: "Tithi at sunrise",
      crossing: "The sun crosses",
      india: "India",
      note: "Computed at each place with astronomy-engine and the Lahiri ayanamsa. Every time is on that place's own clock.",
    },
    flow: {
      title: "From our data: the usual flow, the week of {date}",
      usually: "usually {low} to {high}",
      unit: "m³/s",
      note: "The usual week, modelled: the middle, 10th and 90th percentile of the GloFAS flood model for 1997 to 2025, through Open-Meteo, CC BY 4.0.",
    },
  },
  hi: {
    contents: "इस पृष्ठ पर",
    updated: "अद्यतन {date}",
    sources: "स्रोत",
    sourcesNote: "हर अनुच्छेद अपने स्रोत अंकों से बताता है। तारीख़ें और समय हमारे अपने पंचांग से हैं, द्रिक पंचांग से मिलाए हुए।",
    windows: {
      title: "हमारे आँकड़ों से: सुबह, जगह-जगह",
      place: "स्थान",
      day: "सुबह",
      brahma: "ब्रह्म मुहूर्त",
      range: "{a} से {b}",
      sunrise: "सूर्योदय",
      tithi: "सूर्योदय की तिथि",
      crossing: "सूर्य का संक्रमण",
      india: "भारत",
      note: "हर जगह astronomy-engine और लाहिड़ी अयनांश से गिना गया। हर समय उसी जगह की अपनी घड़ी का है।",
    },
    flow: {
      title: "हमारे आँकड़ों से: {date} वाले हफ़्ते का सामान्य बहाव",
      usually: "आम तौर पर {low} से {high}",
      unit: "m³/s",
      note: "सामान्य हफ़्ता, मॉडल से: GloFAS बाढ़ मॉडल के 1997 से 2025 के रिकॉर्ड का मध्य मान, 10वाँ और 90वाँ पर्सेंटाइल, Open-Meteo के ज़रिए, CC BY 4.0।",
    },
  },
} satisfies Record<Lang, unknown>;
