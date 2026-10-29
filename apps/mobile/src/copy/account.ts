import type { Lang } from "@/shared/app";

/* The account's words beyond the card's title and line (src/copy/patras.ts):
   the email door's two steps, a failed attempt, the prompt's way out, and the
   signed-in account in settings with its delete screen. */

type AccountCopy = {
  email: {
    /** The address field's label. */
    address: string;
    send: string;
    /** "A code is on its way to {email}." */
    sent: string;
    /** The code field's label. */
    code: string;
    confirm: string;
    /** Back to the three doors. */
    back: string;
  };
  /** A sign-in that did not complete. */
  again: string;
  prompt: {
    /** Closes the second-session sheet. */
    later: string;
  };
  settings: {
    /** The section's label. */
    label: string;
    /** "Signed in with {provider}", for an account without an email. */
    via: string;
    signOut: string;
    /** Opens the delete screen. */
    remove: string;
  };
  remove: {
    title: string;
    /** What leaves the server. */
    goes: string;
    /** What stays on the phone. */
    stays: string;
    confirm: string;
    /** Back to settings, the account whole. */
    keep: string;
    /** A delete that stopped short. */
    failed: string;
  };
};

export const ACCOUNT = {
  en: {
    email: {
      address: "Your email",
      send: "Send the code",
      sent: "A code is on its way to {email}.",
      code: "The code from the email",
      confirm: "Keep my mornings",
      back: "Back",
    },
    again: "Try once more.",
    prompt: { later: "Later" },
    settings: {
      label: "Your account",
      via: "Signed in with {provider}",
      signOut: "Sign out",
      remove: "Delete my account",
    },
    remove: {
      title: "Delete your account",
      goes: "This deletes your backup from our server. That is your sheet, your photograph and every Patra. The account goes too.",
      stays: "Everything on this phone stays: your sheet, your photograph and every Patra.",
      confirm: "Delete my account",
      keep: "Keep it",
      failed: "Your account is still here. Try once more.",
    },
  },
  hi: {
    email: {
      address: "आपका ईमेल",
      send: "कोड भेजिए",
      sent: "{email} पर कोड भेजा जा रहा है।",
      code: "ईमेल में आया कोड",
      confirm: "मेरी सुबहें सहेजिए",
      back: "वापस",
    },
    again: "एक बार फिर कोशिश कीजिए।",
    prompt: { later: "बाद में" },
    settings: {
      label: "आपका खाता",
      via: "{provider} से साइन इन",
      signOut: "साइन आउट कीजिए",
      remove: "मेरा खाता हटाइए",
    },
    remove: {
      title: "अपना खाता हटाइए",
      goes: "इससे हमारे सर्वर से आपका बैकअप हट जाएगा। उसमें आपका पत्र, आपकी तस्वीर और हर सुबह का पत्र है। आपका खाता भी हट जाएगा।",
      stays: "इस फ़ोन पर सब कुछ रहेगा: आपका पत्र, आपकी तस्वीर और हर सुबह का पत्र।",
      confirm: "मेरा खाता हटाइए",
      keep: "रहने दीजिए",
      failed: "आपका खाता अभी बना हुआ है। एक बार फिर कोशिश कीजिए।",
    },
  },
} satisfies Record<Lang, AccountCopy>;
