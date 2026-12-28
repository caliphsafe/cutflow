# Pilot release QA

Baseline production commit: 34688041bc74ee58f28b9cf799014c28fd39ad5d. Vercel reports this production deployment READY; this is build evidence only.

- Unit tests: payment state and provider link regression checks in tests/external-payment-state.test.mjs; run via GitHub Actions.
- Existing appointment-fee guard: run in CI and existing build.
- Preview production build: verify corresponding Vercel deployment.
- Browser QA: pending/confirmed/review/expired/cancelled states; clipboard allowed/denied, focus return, offline/retry; inspect phone and desktop widths; keyboard, contrast and reduced motion.
- Real payment and booking QA: authorized test barber and test data only; check Cash App, Venmo, Stripe, exact deposit, barber fallback, duplicate prevention, cancelled/expired appointments and customer portal.
- Verify multi-tenant boundaries, payment reconciliation, notification delivery and database consistency before production launch.
- Direct-only upgrade: verify processor routes refuse new customer payments; verify direct-method readiness and previously published Stripe-only storefront transition. Validate direct balance migration in isolated Supabase, row-lock/idempotency, fee recording and historical session blocking. No migration has been applied. No production release before critical checks pass and approval.
