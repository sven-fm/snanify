import type { Lang } from "@/shared/app";

/* The account's words beyond the card's title and line (src/copy/patras.ts):
   the email door's two steps, a failed attempt, and the prompt's way out. */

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
  },
} satisfies Record<Lang, AccountCopy>;
