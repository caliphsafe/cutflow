# 43DOU production readiness audit — CutFlow

This is a mandatory protocol, not a record that the product has already passed. Execute when an audit is authorized. Use evidence, not assumptions.

## Roles and sequence
Act as a staff product designer, creative director, senior frontend engineer, accessibility specialist, conversion specialist, performance engineer and QA engineer. Inspect code and current experience; inventory routes/roles/components/journeys; establish before screenshots and baseline; research relevant references for major changes; rank defects; fix shared tokens/components first; refine navigation, layouts, screens and interactions; test all relevant states; rerun regression checks; document residual risk. Preserve AGENTS.md, DESIGN.md, PROJECT.md and COMPONENTS.md requirements. Do not stop at recommendations if implementation is authorized.

## Audit passes
1. Design system: lock palette/typography/spacing/radii/elevation/icon and motion tokens; map stray hardcoded values; verify dark/light and barber theme propagation including contrast.
2. Hierarchy and sections: every page/section has purpose, alignment, intentional width, spacing, readable typography, meaningful imagery and clear CTA. Remove redundant copy/borders/cards/controls without losing functionality. Preserve distinctive branding.
3. Every button/link: enumerate purpose, destination, priority, label, dimensions, states, keyboard/touch behavior and actual outcome. Test no dead controls, double submissions, obstructed actions or competing primary CTAs.
4. Interaction completeness: forms, menus, dialogs, tabs, filters, calendar, search, upload, tables, notifications, loading/empty/error/partial/offline/permission/success states where applicable; meaningful inline recovery, stable dimensions, feedback and focus management.
5. Responsive: independently design mobile and desktop. Test 320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920 and 2560 CSS px as applicable; portrait/landscape, safe areas, keyboard, browser chrome, 200% text zoom and 320px reflow. Check overflow, clipping, alignment, wrapping, sticky obstruction, readable media, touch targets and parity. At minimum record visual evidence at 390, 430, 768, 1440 and 1920 where tools permit.
6. Accessibility: target all applicable WCAG 2.2 AA criteria. Normal text contrast >=4.5:1, qualifying large text >=3:1, applicable non-text contrast >=3:1. Aim for 44x44 touch targets (project standard, not WCAG AA minimum). Verify semantic landmarks/headings, labels, accessible names, alt text, status announcements, focus visibility/order/not obscured, keyboard-only journeys, Escape/focus return, reduced motion, accessible authentication and non-drag alternatives. Combine automated axe or equivalent with manual keyboard/screen-reader tests when available. Automated passes alone do not certify compliance.
7. Journeys/conversion: first-time and returning barber/customer, discovery, signup/login/recovery, onboarding, storefront setup/publish, dashboard operations, service/time selection, booking/checkout, confirmation and management. Verify back/forward, refresh, deep links, permissions, retries and recovery. Avoid manipulative design.
8. Performance: optimize media/fonts/JS/CSS/rendering; reserve dimensions; prioritize above-fold media and lazy-load noncritical assets. Target good field Core Web Vitals at 75th percentile: LCP <=2.5s, INP <=200ms, CLS <=0.1. Distinguish lab from field data; mark absent measurements unverified. Check SEO metadata, canonical URLs, structured data, robots, sitemap and PWA assets.
9. Compatibility: test Chrome, Safari, Firefox, Edge, iOS Safari, Android Chrome as available, including uploads, calendars, touch, viewport units, sticky elements, fonts and visual fallbacks. Emulation is not physical-device testing.
10. Regression: run available deterministic unit, integration, end-to-end, visual and accessibility tests; verify existing functionality, no new console errors or missing assets, no security/permission/data/payment regressions. Do not weaken assertions or skip critical failures. Use sandbox/test data, not live charges or destructive actions.

## CutFlow automated checks
- npm run typecheck
- npm run check (no-appointment-fee invariant, typecheck, Next.js production build)
- npm run build when needed; run other available tests and lint scripts discovered in package.json.
- Use Playwright or equivalent and axe where available; capture representative before/after evidence. If tools/accounts/environment are unavailable, label the affected checks unverified.
- Verify the no-appointment-fee invariant, PWA manifest/install icons, logo/favicon, booking/payment/auth/dashboard and all existing routes.
- Verify barber accent propagation for contrasting theme choices, separate logo/profile upload/display, booking summary, glass fallback, publish and customer view. Verify platform lime does not leak into customized customer surfaces except deliberately platform-owned branding.
- Verify multi-tenant boundaries and secure appointment portal. No payment provider activation or live charge as part of visual audit.

## Priority and release gates
Critical: broken essential journey, security/permission breach, data loss, incorrect booking/payment, inaccessible essential task or build failure. High: severe usability/accessibility/layout or reliability problem. Medium: meaningful but nonblocking consistency/interaction issue. Low: polish.
No unresolved critical issue or unverified critical gate may be called launch-ready. High issues require resolution or explicit documented acceptance. Separate actual deployment status from local build results.

## Evidence-based internal readiness score
Weights: visual/brand 10; system consistency 10; buttons/CTAs 10; mobile 15; desktop 10; navigation/usability 10; accessibility 10; functional reliability 10; performance 10; UX writing/conversion 5. Score each with supporting evidence; report unavailable categories/checks as unverified and coverage separately, not as passes. 95–100 target only with release gates satisfied; 90–94 minor polish/verification; 80–89 more improvement; 70–79 significant issues; <70 major improvements. Internal assessment, not industry certification.

## Required audit report
- Executive summary and baseline.
- Route/component/journey inventory and coverage matrix, including viewport/browser and state coverage.
- Prioritized findings with location, severity, impact, fix, implementation and verification status.
- Token mapping and changed files; before/after evidence where available.
- Exact test commands/results, failed/skipped/unavailable checks, score evidence, release recommendation.
- Assumptions, deviations, decisions, remaining blockers and deployment status.
- For repository edits, commit the authorized changes and verify the resulting preview/production deployment only as authorized. Never imply deployment, physical testing, real-user performance or WCAG certification without evidence.

## Responsive regression gate
- `npm run verify:ui` is included in `npm run check` and exercises solid accent foregrounds and light-surface accent derivatives across 4,096 sampled RGB values plus representative colors. It also validates required styles and the mobile uploader layout contract.
- Run the preview-only synthetic responsive QA fixture across dashboard routes, populated and empty identity uploaders, and all 13 standard viewport widths (320–2560 CSS pixels). Synthetic UI tests supplement, but never substitute for, authenticated production-data, real-device, accessibility and payment tests.
- A fixed screen must be verified at both mobile and desktop widths before a visual audit finding is marked resolved. Record observed overflow and alignment failures and rerun the affected routes after correcting them.
