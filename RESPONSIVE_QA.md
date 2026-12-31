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


## December 31 focused responsive follow-up

User-reported evidence: screenshots 1–7 plus Smart match badge and extra-wide sidebar gap. Scope is this targeted correction, not a renewed production certification.

- Auth: back navigation uses the shared button appearance and 44px target across sign-in, signup and recovery. It remains a real link for correct navigation semantics.
- Bookings: split date arrows/current date and date-mode buttons into independent rows on mobile, with 44px controls and full-width search/status filtering.
- Clients and transactions: replaced desktop-width mobile scrollers with individual labeled vertical records at 1200px and below. Search/filter stack at 760px and below. All original fields, detail links, data and export behavior remain intact.
- Shared badges: centered wrapping, non-shrinking status, client memory, Smart match and other badges. The product banner has its own badge selector instead of styling the help wrapper.
- Media: removed the column-axis flex basis causing the empty space above the photo actions.
- Shared header icons: allocated 44px tiles and distinct 44px help controls for storefront, media, settings and product guidance while preserving the existing icons, tooltips and branding.
- Removed the dashboard's centered maximum-width container, aligning its content to the sidebar at wide desktop sizes.
- Expanded the browser fixture to verify the selected-date schedule, 4 auth screens, internal record overflow and visible mobile labels, search/filter stacking, media action gap, badges, icon geometry, and desktop gutter across all 13 standard widths. First expanded browser pass ran 286 checks. Eight auth tablet cases had real 960px minimum-grid overflow at 768 and 820px; fixed by switching auth to a single-column layout at 980px. Three populated storefront fixture cases were measured before image load completed; the visible 1440px fixture confirmed both images loaded (240×360 and 1253×288). The runner now waits for actual image completion and still flags failure at its deadline. The mobile records and measured screenshot issues passed the targeted checks; final expanded rerun completed.

No changes to booking/transaction data or payment rules, authentication behavior, or database contracts. Production stays unchanged absent explicit authorization.

### Final follow-up evidence
- Verified code commit `d81f7f2a523cf2c5699107f1eb499496d8ebb9c1`; Vercel preview `cutflow-4mvvyitxm-caliphs-projects-1777db52.vercel.app` returned READY.
- **286/286 rendered browser cases, zero flagged** (22 screens × 13 widths, 320–2560 CSS px). `npm run check` passed again, including typecheck, production build, no-appointment-fee invariant and 4,107 accent samples.
- 320px selected schedule: 44×44px previous/next buttons, centered 143px date, 44px date-mode buttons on separate row and full-width 247px search/status controls. At 390px both client filters measured 321px wide, each client record 347px; the client and payment lists both had scrollWidth = clientWidth = 347px. Browser client search changed 3 records to 1 and back to 3; transaction type filter changed 7 to 3 and back to 7. Both fields and existing controls retained.
- At 360px Client memory and Smart match badges measured 104×29px and 106×29px respectively; centered text and no overflow. Optional photo actions began 16px after the copy; storefront header icon and help wrapper each 44×44px, symbols 21px and 20px.
- At 2560px sidebar right edge 252px, content page left 252px, first card left 284px, normal 32px inset. Auth panel at 820px measured 820px, card 500px and Back link 44px high; keyboard activation navigated to `/`.
- This is synthetic Chromium preview validation, not actual physical iOS/Android or live-record/payment testing. No production deployment was requested or performed.
