# The paid flow, archived

On 14 December 2026 the owner made snanify.com free. The paid website flow (Stripe Managed
Payments, the three packs, the credit ledger, `/begin`) is kept whole at one commit so it can
come back.

## Where it is

| Copy | Name |
| --- | --- |
| Git tag, on GitHub and locally | `paid-flow-2026-12-14` (commit `56def3a`) |
| Git branch, on GitHub and locally | `archive/paid-flow` |
| Local bundle, outside git (`/backups/` is ignored) | `backups/snanify-paid-flow-2026-12-14.bundle` |

```bash
git checkout paid-flow-2026-12-14                       # look at it
git diff paid-flow-2026-12-14 main -- src/lib/stripe.ts  # what changed since
git clone backups/snanify-paid-flow-2026-12-14.bundle restored   # from the bundle, with no network
```

## What the paid flow is made of

Only for payment:

- `src/lib/`: `stripe.ts`, `credits.ts`, `packs.ts`, `settle.ts`, `fulfil.ts`, `currency.ts`,
  `begin-path.ts`, `meta-capi.ts`
- `src/content/`: `prices.ts`, `begin.ts`
- `src/app/[lang]/begin/` (`page.tsx`, `actions.ts`, `checkout.ts`, `done/`, `go/`)
- `src/app/api/stripe/webhook/route.ts`
- `src/components/pages/`: `Begin.tsx`, `BeginView.tsx`, `PackPicker.tsx`;
  `src/components/live/CreditsLink.tsx`; `Price`, `PriceText`, `TaxNote`, `CurrencyLine` in
  `src/components/ui/index.tsx`
- `scripts/stripe-catalogue.mjs`, `scripts/deliver-webhook.mjs`
- Tables `purchases` and `credit_ledger` (`src/db/schema.ts`, migration `0000`)
- Tests: `tests/unit/{credits,fulfil,stripe-catalogue,currency,begin-path,buyer-path,webhook-route,mint}`

Wired into it: `/today` (the balance check), `mintSitting` in `src/lib/sitting.ts`, the
currency cookie in `src/proxy.ts`, the currency head script in `RootShell.tsx`, the reminder
cron, the landing, `/snan`, `/account`, the emails and the structured data.

## When it left the branch

On 14 December 2026, commit `83ad1aa` on `free-web` ("web: payment out, the old routes
folded into the free site, ...") removed every file listed above, with these differences:

- `src/components/live/CreditsLink.tsx` stays. It is the "Image credits" link under each ghat
  picture, which the photographs' CC licences require, and was listed here by mistake.
- `tests/unit/mint.test.ts` stays, rewritten: `mintSitting` now mints with no ledger row.
- `meta-capi.ts` went: only the purchase event used it.
- The paid site's `/setup`, `/today`, `/account`, `/snan` and `/specimen` went with it, and
  `src/instrumentation-client.ts` (BotID on `/begin` and `/setup` only). `withBotId` stays in
  `next.config.ts`.
- `purchases` and `credit_ledger` stay in `src/db/schema.ts`, marked archived. No migration.
- The reminder cron now writes to anyone with a sitting in the last thirty days, in place of
  anyone with a morning in hand.

## What stays outside git

- **Stripe.** The account, the products and prices made by `scripts/stripe-catalogue.mjs`, the
  webhook endpoint and Managed Payments stay as they are in the Stripe dashboard. Disable the
  webhook endpoint there once the route is gone; enable it again to restore.
- **Vercel.** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and the Meta variables stay set.
- **The database.** `purchases` and `credit_ledger` keep their rows. No migration drops them.

## To bring it back

Check out the tag beside `main`, copy the files above across, restore the `/today` balance
check and `mintSitting`'s booking from the tag, enable the webhook in Stripe, and put the
"Decisions, locked" rows for payment back into `CLAUDE.md` from the tag's copy.
