# CutFlow project brief

## Objective
Make CutFlow a credible, focused multi-tenant business tool for independent barbers and small shops to manage appointments, clients, payments, services, products and operations, with a premium customer-facing booking experience.

## Journeys and scope
- Public discovery: homepage, pricing, demo, signup and login. Explain the product and guide the barber to trial or booking demo.
- Barber activation: registration, Google sign-in where configured, confirmation, recovery, onboarding, storefront setup, services, hours, media, payment connection and publication.
- Barber operations: dashboard, appointments, clients, services, products, media, storefront, payments, reports, settings and install/PWA flows. Inspect actual routes and role restrictions rather than assuming every feature is implemented.
- Customer: branded storefront, barber identity, services, pricing and availability; booking, preferences, contact information, deposit/payment, confirmation and appointment management including applicable reschedule/cancel, balance payment, calendar and receipt.
- Owner/admin: authorized platform operations and permission boundaries where present.

Existing route examples (not exhaustive): /, /signup, /login, /onboarding, /dashboard, /dashboard/connections, /dashboard/media, /dashboard/storefront, /b/[slug], /book/[slug], /manage/[token]. Inventory actual routes in app/ and record coverage during each audit.

## Business invariants
Preserve established authentication, multi-tenant access controls, APIs, data model, booking availability, payment handling, customer communications and dashboard functionality. Stripe is the active production provider described in README.md; preserve any current verified provider configuration and do not activate dormant integrations without separate authorization. CutFlow must not introduce an appointment transaction percentage; existing processor fees and subscription arrangements remain distinct. Never invent pricing or business policies.
Preserve approved logo/brand identity and existing public URLs. Barber-owned storefront branding must use the barber's accent and independent logo/portrait assets. Do not change stored data or payment semantics simply to improve presentation.

## Scope of a launch audit
The earlier marketing-only redesign scope does not limit a separately authorized full product audit. When the owner requests the full 43DOU production-readiness audit, include all available public, barber, customer and applicable owner surfaces, both desktop and mobile. Functional changes must be necessary, documented and safe; major business-model changes and unverified integrations remain out of scope. Use test accounts/sandbox for sensitive actions. No live transactions or destructive production tests. This document authorizes no implementation or deployment by itself.

## Success
Users understand their next action and can complete critical journeys with minimal friction, correct feedback and no regression. Storefronts feel individually branded while the platform remains consistent. Release decisions follow QA.md, not appearance alone.
