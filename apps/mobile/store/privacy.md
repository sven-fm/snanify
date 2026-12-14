# The privacy answers

The answers for Apple's App Privacy section (the privacy "nutrition" label) and for Google
Play's Data safety form, taken from what the code sends today. Read with the code, not
instead of it: when a field is added to a request, this file changes in the same commit, and
so does `ios.privacyManifests` in `app.json`, which states the same thing to Apple in the
binary.

The sources:

| What | Where |
| --- | --- |
| The device record and the events | `apps/mobile/src/track/track.ts` (the phone), `src/lib/app-events.ts` and `src/app/api/app/v1/events/route.ts` (the server) |
| The consent question | `apps/mobile/src/track/consent.tsx`, `apps/mobile/src/copy/track.ts` |
| The account and the backup | `apps/mobile/src/account/`, `src/lib/app-backup.ts`, `src/app/api/app/v1/backup/route.ts` |
| The tables | `src/db/app-schema.ts` (the `app` schema) |
| The river figures | `src/app/api/app/v1/rivers/route.ts`, a plain GET that sends nothing about the person |

## What leaves the phone

**1. The device record, from the first open, for every install.** One row per install in
`app.devices`, updated on every report:

- a device id: a random UUID the app mints on first open. It is the app's own number, not
  the advertising identifier (IDFA or the Google advertising ID), not the IDFV, not the
  Android ID;
- the platform, the OS version, the app version, the phone's locale, the edition the app is
  read in (en or hi), the time zone;
- the install source: the share link's ref, read from the Play Install Referrer on Android.
  The ref is derived from the sharer's device id: its first eight hex characters;
- the consent answer: granted, denied or not required;
- first seen and last seen.

The server adds the place the request came from, from Vercel's edge headers: the **country**
always, and the **IP address, region and city** only when consent is granted or not
required. The **phone model** follows the same rule. Under "denied", and until the person
answers where the question is asked, those four are stored as null. The question is asked
only where the law asks it (the EU, the EEA, the UK and Switzerland: `adsAllowed` in
`src/lib/meta.ts`).

**2. The events.** Ten names (`EVENT_NAMES` in `src/db/app-schema.ts`): first open,
location set, setup done, snan started, snan done, share pressed, share opened (a share
target opened with the sheet; the phone cannot see whether a message was sent), second
session, reminders granted, account made. Each carries the phone's time and at most a few
plain properties: the water's slug, the morning number, whether the place came from GPS or
the city list, which sign-in made the account. Never a name, the sankalp, a coordinate or a
photograph.

**3. The account, only when the person makes one.** Optional, offered from the second
session. Sign-in runs through Snanify's Clerk instance, the website's own, with Google or an
emailed link, and Apple on iOS. Clerk holds the email address, and the name when Apple or Google passes one
on, and the Clerk user id. The backup (`app.backups`, one row per account) holds:

- the profile: the place (its label, and a GPS place's latitude and longitude rounded to
  one decimal, about 11 km, or the chosen city's own point), the water, the prayer, up to
  five household names, the sankalp;
- every Patra entry: the day, the moment it was made (`madeAt`), the time zone, the water,
  the morning number, the tithi, the day's occasion when there was one, the day's river
  reading, the sankalp of that morning, whether it was shared;
- the photograph, once, as a JPEG in Vercel Blob at an unguessable URL.

The sheets' images stay on the phone; a new phone draws them again from the entries. Making
an account also writes the account id onto the device's row, so from then on the device
record and its events are joined to the account.

**Deleting the account, in the app.** Settings, Your account, Delete my account: a confirm
screen names what goes and what stays, and one press deletes. The app sends DELETE to
`/api/app/v1/backup`, which removes the backup row, the account row and every photograph
under `app/<account id>/` in Blob, and unlinks the account's devices (their rows and events
stay, joined to no account). The app then deletes the Clerk user through Clerk, and signs
out. Everything on the phone stays. Signing out (Settings, Your account, Sign out) keeps the
phone's data and the backup as they are.

**What stays on the phone:** the GPS fix itself (the app keeps the place at two decimals, and
a backup carries it at one), the
Patra images, the photograph and the names and sankalp until an account exists, the
reminder schedule, the settings.

**Version 1.1.0 adds nothing that leaves the phone.** The day's panchang is computed on the
phone (`apps/mobile/src/panchang/`); its image is drawn on the phone and handed to WhatsApp
or the share sheet (`sharePanchang` in `apps/mobile/src/share/share.ts`), which records no
event, so only the smart link's ref counts what it brings. The mornings in a row are counted
from the phone's own Patras. The bell plays sounds bundled in the app, and the Appearance and
Sound choices are settings on the phone. The event names, the device record and the backup
are unchanged, so both forms keep their 1.0 answers.

**Who processes it:** Vercel (hosting, Blob), Neon (the database), Clerk (accounts), Apple
and Google (only for their own sign-in). Each is a processor working for Snanify. Nothing is
sold, and nothing is shared with an advertiser, a data broker or an ad network. No ad SDK
and no third-party analytics SDK ships in the app.

---

## Apple: App Privacy

**Do you or your third-party partners collect data from this app?** Yes.

**Tracking.** No. The app links no data with third-party data for advertising, shares
nothing with a data broker, reads no advertising identifier and shows no App Tracking
Transparency prompt. `NSPrivacyTracking` is false and `NSPrivacyTrackingDomains` empty.

**Household names.** Both stores get the same answer: the up to five names on the sheet are
filed as user content (Apple: Other User Content; Google: Other user-generated content),
never as Name. They are what the person writes onto the sheet they make, the household
they hold in mind, and travel only inside the backup with the sankalp. Name, in both forms,
means the account holder's own name, which reaches Clerk only from Apple or Google sign-in.

**Linked to the user.** Apple's form asks per data type, with no "sometimes". Every type
below is answered **linked**: the account data always is, and the device id and everything
keyed by it join the account once one is made.

| Apple category | Data type | What it is in Snanify | Purposes |
| --- | --- | --- | --- |
| Identifiers | Device ID | The app's own random device UUID | Analytics, App Functionality |
| Identifiers | User ID | The Clerk user id, with an account | App Functionality |
| Contact Info | Email Address | Held by Clerk, with an account | App Functionality |
| Contact Info | Name | Passed to Clerk by Apple or Google sign-in, when the person lets them | App Functionality |
| Location | Coarse Location | Country always; region and city from the IP with consent; the backup's place (a GPS place at one decimal, or a listed city's point) | Analytics, App Functionality |
| User Content | Photos or Videos | The one photograph, in the backup | App Functionality |
| User Content | Other User Content | Household names, the sankalp, the prayer, the Patra entries, in the backup | App Functionality |
| Usage Data | Product Interaction | The ten events | Analytics |
| Usage Data | Other Usage Data | The install source (the share link's ref) | Analytics |
| Diagnostics | Other Diagnostic Data | Phone model (with consent), OS version, app version, locale, time zone | Analytics |

**Not collected:** Precise Location (the backup's GPS place leaves the phone at one decimal),
Health and Fitness, Financial Info, Contacts, Browsing or Search History, Sensitive Info,
Purchases, Emails or Text Messages, Audio Data, Gameplay Content, Customer Support, Crash
Data, Performance Data, Advertising Data.

The IP address has no category of its own in Apple's form: it is answered as the Coarse
Location derived from it.

---

## Google Play: Data safety

`play.md` walks Play Console's form question by question from these answers.

**Does your app collect or share any of the required user data types?** Yes.
**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS only).
**Do you provide a way for users to request that their data is deleted?** Yes. In the app:
Settings, Your account, Delete my account. Without the app: `https://www.snanify.com/privacy#app-delete`, which asks for
deletion by email from the account's address. That URL is also the form's **Delete account
URL**. Deletion is of the whole account; there is no partial deletion to name.
**Account creation:** OAuth (Google, Apple) and a one-time code sent by email; no password.

**Shared with third parties:** none. Vercel, Neon and Clerk are service providers, which
Google's form does not count as sharing.

| Google category | Data type | Collected | Optional or required | Purposes |
| --- | --- | --- | --- | --- |
| Location | Approximate location | Country always; region and city from the IP with consent; the backup's place: a GPS place at one decimal (about 11 km), or the listed city's own point | Required (the country) | Analytics, App functionality |
| Personal info | Name | From Apple or Google sign-in, when the person lets them pass it on | Optional | Account management |
| Personal info | Email address | Held by Clerk, with an account | Optional | Account management |
| Personal info | User IDs | The Clerk user id | Optional | Account management |
| Photos and videos | Photos | The one photograph, in the backup | Optional | App functionality |
| App activity | App interactions | The ten events, and the install source | Required | Analytics |
| App activity | Other user-generated content | Household names, the sankalp, the prayer, the Patra entries, in the backup | Optional | App functionality |
| App info and performance | Diagnostics | Phone model (with consent), OS version, app version, locale, time zone | Required | Analytics |
| Device or other IDs | Device or other IDs | The app's own random device UUID | Required | Analytics, App functionality |

**Not collected:** precise location, financial info, health and fitness, messages, audio, files and docs,
calendar, contacts, web browsing, crash logs, the advertising ID.

**Ephemeral processing:** no; what is collected is stored.

---

## When these answers change

- **Ads arrive.** The spec keeps ads for a later project. The day an ad SDK ships, or a row
  about a device goes to an advertiser or an ad network, the answers change: Third-Party
  Advertising as a purpose, Tracking to yes on iOS with the App Tracking Transparency
  prompt, sharing to yes on Google. The consent screen's line about advertisers describes
  figures about the audience as a whole; per-device rows are a different answer.
- **The backup's place.** A GPS place leaves the phone at one decimal
  (`backupPlace` in `apps/mobile/src/place/nearest.ts`). Sending it any finer makes it
  Precise Location in both forms.
- **A crash reporter** (Sentry or the like) adds Crash Data and Performance Data.
