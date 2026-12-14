import { ordinal } from "@/lib/ordinal";

/* ---------------------------------------------------------------------------
   The morning kept, in words: "fourth", "12th", "चौथी". Pure, so the badge
   on the sheet, the mark and the share line say it the same way.
   --------------------------------------------------------------------------- */

const EN_NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
/* Feminine, because सुबह is: पहली सुबह, दूसरी सुबह. */
const HI_NTH = ["पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं"];

/** "fourth", "twelfth" as "12th": the word up to ten, then the figure. */
export function nthMorning(n: number, lang: string): string {
  const words = lang === "hi" ? HI_NTH : EN_NTH;
  if (n >= 1 && n <= words.length) return words[n - 1];
  return lang === "hi" ? `${n}वीं` : ordinal(n, "en");
}
