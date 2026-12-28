# CutFlow

Booking and business management for independent barbers. One monthly subscription, zero CutFlow commission on appointments. Clients pay the barber's own Cash App or Venmo business account directly. Payment provider fees may apply; CutFlow never holds appointment funds.

## New appointment payment policy
- Only enabled Cash App and Venmo accounts are offered for new online deposits and balances. Stripe remains for CutFlow subscriptions and handling previously initiated payments, historical records and refunds.
- Deposit payment uses the unique booking code in the payment note. Forwarded notices are matched by the existing worker; barbers can verify unmatched receipts manually.
- Balance payment opens the barber's direct account with a distinct booking note. The barber confirms actual receipt in Bookings. The balance is not marked paid from a link click.
- Cash can be recorded at the shop when appropriate. Provider fees in reports are recorded amounts, not necessarily the provider's actual total fees.
- Existing Stripe-only barbers must add at least one direct payment account before the transition.

## Release
See QA.md and DIRECT_PAYMENTS_UPGRADE.md. Apply the balance ledger migration in a test database first. Do not release until historical payment sessions, direct payment setup, authenticated receipt matching and real test bookings have been reviewed. Subscription billing remains unchanged.
