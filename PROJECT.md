# CutFlow product brief

Independent barber booking and business management. Customers choose a service and appointment, complete their booking and access their appointment. Barbers manage schedule, clients, services, products, storefront, payments and reporting. CutFlow charges a subscription rather than adding an appointment percentage; provider fees may apply.

Current stack: Next.js 16, React 19, Supabase, Stripe, external Cash App and Venmo deposit workflows. Current package version: 2.8.0. The external payment launch guide supersedes the older Stripe-only README description.

Primary journeys:
- Barber: sign up, set services/hours, configure payment methods, publish storefront, manage appointments.
- Customer: select service/time, enter details, pay deposit, view confirmation and manage appointment.
- Returning customer: reuse saved preferences.
- Barber payment: see actual deposit status, reconcile unmatched payments and manage balances.

Pilot scope: customer external-payment screen and status verification, with no schema, provider, pricing or production data changes. Preserve the existing unique booking code, Cash App amount prefill, Venmo profile link and barber confirmation fallback. Future work: authorized end-to-end payment tests, booking conflict and availability review, dashboard and onboarding refinements.
