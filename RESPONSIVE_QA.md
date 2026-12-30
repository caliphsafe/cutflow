# Responsive dashboard and storefront remediation
December 30, 2026. Follow-up to the launch audit; this is not a full production certification.

## Findings and corrections
| Priority | Surface | Before / cause | Correction |
|---|---|---|---|
| High | Mobile storefront editor | Legacy media-bridge child grid overrode the two asset uploaders' grid. Profile and logo could overlap. | Independent identity-media section, constrained grid tracks, stacked mobile cards, wrapping 44px controls, separate image values and concurrent-safe state updates. |
| High | Public storefront and standalone booking | Solid-accent foreground was reused on pale tinted backgrounds, making white text illegible for dark selected accents. | Separate solid-fill foreground and contrast-safe light-surface accent token; selected rows/dates/times use dark text. Solid surfaces fall back when blur is unsupported. |
| High | Booking policies | Form layout, settings rows, blocks list and save bar lacked defined CSS. | Cards, input grid, grouped toggles, block list, responsive save actions and inline feedback. Failed requests no longer indicate false success. |
| Medium | All dashboard routes | Inconsistent header gaps, card insets, form widths and action wrapping. | Shared layout rhythm, constrained grids, responsive actions, touch sizing, safe-area spacing and loading/empty/error presentation. Intentionally edge-to-edge lists and tables remain so. |
| Medium | Image uploaders | Ambiguous action names, fixed action layout and upload state. | Asset-specific accessible labels, wrapping buttons, loading/disabled/error feedback, separate portrait and contained logo presentation. |

## Reproducible evidence
- First verified preview: commit `5b1af0f8a5b6c1cb62dcf4763563a2c6227373f7`. Browser-based synthetic fixture: 96 of 96 geometry cases, zero flagged (15 dashboard screens and the customer storefront; 320, 390, 768, 1024, 1440, 2560 CSS px).
- At 390px, profile and logo cards each measured 261px wide, stacked with 14px gap. At 1440px, each measured 299.5px wide, horizontal gap 14px. Desktop portrait and logo preserve their different aspect ratios.
- Browser checked booking policies at 390px: contained cards, fields, settings and save action.
- Browser walked customer booking through service, date, time, details and review, with synthetic data and checkout disabled. Sample service $45, deposit $10, balance $35; no real transaction. Purple #715AA8: white text on solid accent, dark text on selected tinted service/date/time; pale #FAF0D9: black text on solid accent, darker accent text for status on light surface.
- `npm run check` passed, including no-appointment-fee invariant, 4,107 sampled accent colors and CSS contracts, TypeScript and Next production build. Local demo HTTP smoke: 22 of 22 routes returned HTTP 200; not a live authenticated test.
- The expanded fixture covers all 13 widths specified in QA.md, empty and populated uploaders, and explicit internal overflow/touch-control checks. Verified on commit `d7c495089ceb9fef88701d77a393b73de1c0d86f`: **221 of 221 rendered cases, zero flagged**. At 390px, all three policy cards measured 347px wide with 18px padding; at 1440px, each had 24px padding. Synthetic portrait (240 × 360) rendered with cover and wide logo (1253 × 288) rendered with contain, the uploaders remained separate at both 390px and 1440px. Browser console inspection showed extension metadata warnings only in the sampled log; the fixture reported no captured runtime errors. Run it from the preview route `/qa-preview/customer-1`. It uses synthetic data and rejects writes and external fetches. It is not available in production.

## Scope and remaining release gates
Coverage: overview, bookings, clients, client detail, payments, connections, reports, services, products, media, storefront, policies, settings, subscription, readiness and a public storefront fixture. The current regression gates validate specific geometry and contrast contracts, not every button or all populated/error states. Before/after baseline consists of reported screenshots and source-level findings; exact matching before screenshots were not captured.
No changes to payment model, live records, database, authentication, availability, payment-provider activation or subscription rules. No package-lock change in the branch.
No defensible weighted 95/100 readiness score can be declared without independently verified authenticated onboarding, real uploads/publish, payment sandbox and permission-boundary tests, appointment management, physical iOS/Android, broader keyboard/screen-reader and WCAG testing, and measured performance. Keep this work in preview until those gates are completed and production publication is authorized.
