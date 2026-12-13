# The store listing

Where the words for each store live, and what both stores share. Every line is written under
the rules in `CLAUDE.md`: never claim a physical rite happened, never promise a spiritual
outcome, no negative constructions beyond a two-word fear remover, no em dashes, no coined
names, the flow never called "measured". The brand stays Latin, "Snanify", in both editions.

| Store | File | What it holds |
| --- | --- | --- |
| App Store | `app-store.md` | The listing as sent to App Store Connect: name, subtitle, keywords per storefront, promotional text, description and What's New in English and Hindi, and the ten screenshots (`screens/compose.mjs`) |
| Google Play | `play.md` | The paste sheet for Play Console, version 1.1.0: app name, short and full description and release notes in en-US and hi-IN, the store settings, every App content answer, the Data safety form, and the graphics in `play/` (`screens/play.mjs`, `screens/feature.mjs`) |

Until 1.1.0 this file held both listings in one calm text. The App Store listing moved to
`app-store.md` on 3 December 2026, louder and built for search; the Google Play listing
moved to `play.md` with 1.1.0, which adds the day's panchang, the mornings in a row, the
bell and day and night by choice. Each store's text now lives in one place only.

## Both stores

| | App Store | Google Play |
| --- | --- | --- |
| Name, English | `Snanify: Ganga Snan & Panchang` | the same |
| Name, Hindi | `Snanify: गंगा स्नान और पंचांग` | the same |
| Category | Lifestyle, and Reference second | Lifestyle |
| Age rating | 4+ | Everyone, from the IARC questionnaire: no violence, no user chat, no purchases |
| Price | Free, no in-app purchases | Free, no in-app purchases, no ads |
| Support | `https://www.snanify.com/faq` | the contact email in Store settings |
| Website | `https://www.snanify.com` | `https://www.snanify.com` |
| Privacy policy | `https://www.snanify.com/privacy` | `https://www.snanify.com/privacy` |
| Account deletion | Settings, Your account, Delete my account | the same, and `https://www.snanify.com/privacy#app-delete` |

Locales: App Store `en-US` (primary), `en-GB`, `en-CA`, `en-AU`, `hi`. Google Play `en-US`
(default) and `hi-IN`; Play shows `en-US` to every English reader, so `en-GB`, `en-IN`,
`en-AU` and `en-CA` need a copy only to say something different.

## Notes for whoever pastes these

- The mark's press in the app reads "Share now" ("अभी साझा कीजिए"), and the five parts carry
  the website's names (पाठ, श्वास, संकल्प, मौन, चिह्न in Hindi), so the descriptions name them
  the same way. The Panchang screen's press reads "Send today's panchang" ("आज का पंचांग
  भेजिए"), the tabs Snan, Muhurat, Rivers, Patras (स्नान, मुहूर्त, नदियाँ, पत्र). If the app's
  labels change, change both files.
- Every Hindi line is a draft for the owner's pass, as on the website.
- A new version's What's New is written once, in `app-store.md`, and copied word for word
  into `play.md`'s release notes, so both stores tell the same facts.
