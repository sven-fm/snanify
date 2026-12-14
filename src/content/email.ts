import type { Lang } from "@/lib/locales";
import type { FlowBand } from "@/lib/riverdata";

/* ---------------------------------------------------------------------------
   The reminder email.

   It is read at the hour somebody chose, half awake: four lines and a button
   to the Snan tab. It goes to somebody who sat in the last thirty days and
   kept the reminder on, so it sells nothing.

   It leads with what the river is doing this morning, in the
   subject and the first line, because that is the reason to open it; one
   line of invitation follows. It never mentions a streak, a count, or a day
   missed. In the HTML it is a capitals headline with the river in sindoor, the
   state and one plain sentence, a five-cell gauge with today's cell marked
   (none when the feed is quiet), the small figure row, and the button.
   --------------------------------------------------------------------------- */

const en = {
  reminder: {
    /* One sentence per flow band, so the mail never prints a raw band word.
       It is the subject too, without its full stop. */
    lines: {
      slack: "The {water} is running thin this morning.",
      low: "The {water} is running low this morning.",
      usual: "The {water} is running at its usual level this morning.",
      full: "The {water} is running full this morning.",
      spate: "The {water} is in spate this morning.",
    } satisfies Record<FlowBand, string>,
    /* The quiet feed: nothing about today, so the subject and the line say so. */
    quiet: "The {water}: today's figure is on its way.",
    headline: "The {water}, this morning.",
    today: "Today",
    invite: "Your three minutes are ready whenever you are.",
    cta: "Sit with the {water}",
    link: "Open this morning here:",
    stop: "Stop these reminders",
    footer: "Change the hour on your account page. Snanify, snanify.com",
  },
};

const hi = {
  reminder: {
    lines: {
      slack: "{water} आज सुबह बहुत कम बह रही है।",
      low: "{water} आज सुबह कम बह रही है।",
      usual: "{water} आज सुबह अपने सामान्य स्तर पर बह रही है।",
      full: "{water} आज सुबह भरपूर बह रही है।",
      spate: "{water} आज सुबह उफान पर है।",
    } satisfies Record<FlowBand, string>,
    quiet: "{water}: आज का आँकड़ा आ रहा है।",
    headline: "{water}, आज सुबह।",
    today: "आज",
    invite: "जब आप तैयार हों, आपके तीन मिनट तैयार हैं।",
    cta: "{water} के साथ बैठिए",
    link: "आज की सुबह यहाँ खोलिए:",
    stop: "ये सूचनाएँ रोकिए",
    footer: "घड़ी अपने खाते के पृष्ठ पर बदलिए। Snanify, snanify.com",
  },
};

export const emailContent = { en, hi } satisfies Record<Lang, typeof en>;
