import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The sheet's fields, set up once on /start and on the app's onboarding: which
   water, a photograph, whose names, which prayer, your own sankalp.
   Everything can be changed later.

   THE LABELS DO THE TEACHING. A label, and one short hint only where the
   field needs one (the names, the sankalp), is the whole instruction. The
   owner's words, 18 October 2026.
   --------------------------------------------------------------------------- */

const en = {
  meta: {
    title: "Set up your sheet | Snanify",
    description: "Choose your water, add your family's names, and write your sankalp once.",
  },

  water: {
    label: "Choose your river",
  },
  portrait: {
    label: "Photo (optional)",
    choose: "Choose a photo",
    change: "Choose another",
    remove: "Remove it",
  },
  names: {
    label: "Your family's names",
    hint: "Up to five. Your own name first.",
    placeholder: "Name",
    add: "Add a name",
  },
  prayer: {
    label: "Select your prayer",
    none: "Without a prayer",
  },
  sankalp: {
    label: "Your own sankalp",
    hint: "Your intention for the snan. You hold it on screen each morning. Take one or write your own.",
    placeholder: "Your sankalp, in your own words",
    remaining: "{n} characters left",
    /** Three to take as they are, or to start from. Tap one and it fills the field. */
    examplesLabel: "Or take one of these",
    examples: [
      "For my mother, every morning this month.",
      "For the family, near and far, and a steady mind.",
      "For my father, who first took me to the river.",
    ],
  },
};

const hi = {
  meta: {
    title: "अपना पत्र तैयार कीजिए | Snanify",
    description: "अपना जल चुनिए, परिवार के नाम जोड़िए, और अपना संकल्प एक बार लिखिए।",
  },

  water: {
    label: "अपनी नदी चुनिए",
  },
  portrait: {
    label: "फ़ोटो (चाहें तो)",
    choose: "फ़ोटो चुनिए",
    change: "दूसरी फ़ोटो चुनिए",
    remove: "हटाइए",
  },
  names: {
    label: "परिवार के नाम",
    hint: "पाँच तक। पहले अपना नाम।",
    placeholder: "नाम",
    add: "एक नाम जोड़िए",
  },
  prayer: {
    label: "अपनी प्रार्थना चुनिए",
    none: "बिना प्रार्थना के",
  },
  sankalp: {
    label: "आपका अपना संकल्प",
    hint: "यह स्नान का आपका संकल्प है। हर सुबह आप इसे स्क्रीन पर थामते हैं। एक चुनिए या अपने शब्दों में लिखिए।",
    placeholder: "आपका संकल्प, आपके अपने शब्दों में",
    remaining: "{n} अक्षर बाकी",
    examplesLabel: "या इनमें से एक लीजिए",
    examples: [
      "मेरी माँ के लिए, इस महीने हर सुबह।",
      "परिवार के लिए, पास और दूर, और स्थिर मन के लिए।",
      "मेरे पिता के लिए, जो मुझे पहली बार नदी पर ले गए।",
    ],
  },
};

export const setupContent = { en, hi } satisfies Record<Lang, typeof en>;
