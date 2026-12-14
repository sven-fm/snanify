import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The snan, in words (spec 6.4 and 7.2).

   The snan speaks softly: short, calm, active. The screen does the pacing
   and every line is one idea, because a person reading a paragraph is a
   person not breathing. Inside the sitting there is no selling and no count
   of mornings; the morning seal at the mark is the only number of that kind.

   `{river}` in `begin.ready` is filled at render and set in sindoor.
   --------------------------------------------------------------------------- */

const en = {
  meta: {
    title: "This morning | Snanify",
    description: "Three minutes with your river.",
  },

  begin: {
    ready: "Your {river}, this morning.",
    band: "Take three minutes. Keep your sound on.",
    cta: "Begin",
  },

  /** "Part 2 of 5", read by screen readers over the bar; sighted readers see the bar. */
  partOf: "Part {n} of {total}",
  next: "Next",

  reading: {
    label: "Your river today",
    /** "3,880 km from you", from the request's own coordinates. Absent when there are none. */
    distance: "{km} km from you",
  },

  breath: {
    label: "The breath",
    /** Over the river, with the seconds of that half of the breath counting down under it. */
    in: "Breathe in",
    out: "Breathe out",
  },

  vow: {
    label: "Your sankalp",
    hold: "Press and hold until this turns red",
    /** Over the press: what to do with the words while the thumb is down. */
    say: "Say your sankalp, in your heart or aloud.",
    holding: "Keep holding",
    done: "Held",
  },

  stillness: {
    label: "The stillness",
    line: "Be still with the river.",
    note: "The river keeps running.",
  },

  mark: {
    label: "Your Sankalp Patra",
    done: "Snan done.",
    after: "Your Sankalp Patra is ready. Send it to your family.",
    cta: "Send it to the family",
    /** Once the mark is done: the plain way out, beside the cross. */
    home: "Back to today",
  },



  /** The small cross at the corner of the practice. Leaving before the mark keeps no sheet. */
  leave: "Close",
};

const hi = {
  meta: {
    title: "आज सुबह | Snanify",
    description: "अपनी नदी के साथ तीन मिनट।",
  },

  begin: {
    ready: "{river} के साथ, आज सुबह।",
    band: "तीन मिनट दीजिए। आवाज़ चालू रखिए।",
    cta: "शुरू कीजिए",
  },

  partOf: "{total} में से भाग {n}",
  next: "आगे",

  reading: {
    label: "आज आपकी नदी",
    distance: "आपसे {km} कि.मी. दूर",
  },

  breath: {
    label: "श्वास",
    in: "साँस लीजिए",
    out: "साँस छोड़िए",
  },

  vow: {
    label: "आपका संकल्प",
    hold: "इसके लाल होने तक दबाए रखिए",
    say: "अपना संकल्प मन में या बोलकर कहिए।",
    holding: "दबाए रखिए",
    done: "थाम लिया",
  },

  stillness: {
    label: "मौन",
    line: "नदी के साथ शांत रहिए।",
    note: "नदी बहती रहती है।",
  },

  mark: {
    label: "आपका संकल्प पत्र",
    done: "स्नान हो गया।",
    after: "आपका संकल्प पत्र तैयार है। इसे परिवार को भेजिए।",
    cta: "परिवार को भेजिए",
    home: "आज पर लौटिए",
  },



  leave: "बंद कीजिए",
};

export const todayContent = { en, hi } satisfies Record<Lang, typeof en>;
