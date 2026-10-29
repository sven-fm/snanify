# The app as a new user meets it

29 October 2026. A walk through the iOS build on an iPhone 18 Pro simulator, as someone who
tapped a Patra in a family WhatsApp group and installed. What works, where people will drop
off, and what was changed the same day.

## The path, step by step

| Step | What they see | Verdict |
| --- | --- | --- |
| Install, first open | Splash, then the mark takes its snan (new) and lifts | Good |
| City | "WHERE DO YOU LIVE?", a field and "Use my location" | **Drop-off risk 1** |
| Water | Six ghat photographs, the river's state on each | Good, the best screen in onboarding |
| Sheet | "YOUR SHEET": a prayer, names, a photo | **Drop-off risk 2** |
| Sankalp | Three examples and "or write your own", Begin | Good |
| The sitting | Reading, breath, hold, stillness, mark | Strong. Next on the stillness was broken (fixed) |
| The mark | "SNAN DONE.", the sheet (new), Share now | Good now. The sheet was invisible before today |
| Leaving | The cross, then "TOMORROW AT 06:56." and Remind me | **Drop-off risk 3** |
| The reminder | Fires on time: "Your snan. Your Ganga snan. Three minutes, from home." | Good. A tap now lands on the Snan tab (new) |
| The next open | The Snan tab, unchanged by the morning they just kept | **Drop-off risk 4** |

## Where people will drop off

1. **The first question is "Where do you live?", before any word on what this is.** The
   person came from a WhatsApp sheet; the app opens and asks for their city. Nothing says
   free, three minutes, your river. The hint ("Your sunrise and muhurat times come from
   here") answers why the city, not why the app. Recommendation: one opening screen before
   the city, the river at the foot, three short lines (your river, from home; three
   minutes; free) and one press. It costs a tap and buys the next four screens.

2. **"Your sheet" means nothing yet.** On the third screen the person meets a word they have
   never seen and is asked for names before they know where the names go. Recommendation: a
   small live sheet on that screen that writes their name in as they type it, the same
   thumbnail the mark now uses. It explains the step and it is the most delightful thing
   the app could do there.

3. **The reminders are asked only if they leave through the cross.** Share now opens
   WhatsApp. Many people will send the sheet and never come back to the app that morning, so
   they never see "Tomorrow at 06:56", and the reminders are the whole return loop.
   Recommendation: when the share sheet closes, go straight to the reminders screen, and on
   the next open ask once if it was never answered.

4. **The Snan tab forgets the morning.** After a snan it still says "Begin your snan" with
   the same layout. Nothing says today is done, nothing counts the mornings, nothing shows
   the sheet. Recommendation: after today's snan, the Snan tab shows today's sheet with
   "Share again", the morning count, and Begin moves below as "Sit again".

5. **Smaller ones.** Names are required before a first try (keep it, it is what makes the
   sheet, but the live sheet in point 2 makes it feel worth it). The only way out of the
   mark is a small cross in the corner; a "Done" under Share now would help.

## What only the server can show

- River figures read "today's figure is on its way" on every water, because
  `/api/app/v1/rivers` is on the `apps` branch and not deployed. Expected until it ships.
- The EU consent screen did not appear (the simulator's zone is Athens). The server decides
  where consent is needed, and its endpoint is the same undeployed one. Until it answers,
  the app sends only the basics, which is the safe default.
- The account card and the second-session prompt need the app's Clerk key, which is not set.

## Android

The debug build installs and runs on the Android emulator (Medium Phone, API 37). Every
onboarding screen renders as on iOS: the type, the Devanagari, the ghat photographs, the
river. The sitting opens and moves through its parts. The emulator itself could not judge
anything timed: API 37 forces software graphics, and the JavaScript ran minutes behind the
touches, so the hold, Next and the clock need a real Android phone or an API 35 image with
GPU graphics. Two things to check there:

- **The first sitting on a new phone works out about 120 days of panchang** (the occasion
  cache is empty on a fresh install). It takes about 0.3 seconds in Node on a Mac; on a
  low-end Android in a release build it may hold up the sitting's first seconds. If it does,
  ship the occasion dates precomputed for the next two years instead of working them out on
  the phone.
- **The "find nearby devices" prompt** on first open comes from the developer build's
  server discovery, not from the app. The store build does not ask for it.

## Changed today

- **Type on iOS.** Display headlines lost their tops and press labels rode high: an iOS
  line-height quirk with tall fonts. One shared Text component fixes it everywhere.
- **The launch.** The splash hands over to the same mark drawn in the app; the sun goes under
  the horizon and rises while the water ripples, then the paper lifts (about 1.5 seconds,
  once per cold start, off under reduced motion).
- **Entrances.** The tabs set themselves block by block (the design system's `pull`,
  staggered) once the launch has lifted.
- **The sheet on the mark.** The day's Patra comes up out of the press beside "Your family
  will want to see this", so people see what they are about to send.
- **Next on the stillness.** A quick tap did nothing: the count's per-second fade took the
  touch. Fixed.
- **Reminder taps** land on the Snan tab.
- **A paper band behind the clock**, so scrolled content passes under it.
- **Muhurat times** name the phone's zone, not the chosen city ("London 07:04" beside a
  clock set to Athens).
- **"London, Ontario, Ontario"** now reads once.

## More life, next

In order of what a person would feel:

1. The live sheet on the setup screen (point 2): the name writes itself in as they type.
2. The Snan tab after a snan (point 4), with the sheet and the morning count.
3. The gauge's dot travels from "usual" to today's figure when the reading arrives, and the
   ring pulses (already built; it shows once the feed is live).
4. The Patras stats count up to their numbers the first time the tab opens.
5. A soft haptic tick on each second of the hold, so the thumb feels the sankalp fill.
