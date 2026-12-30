# CutFlow component contracts

Inspect actual component names and implementations before modifying them. Preserve props, identifiers and handlers unless a necessary change is explicitly documented.

## Existing contracts
- Logo: approved SVG lockup or compact mark from /public/brand. theme controls light/dark asset; compact selects mark-only; remain a link to supplied href.
- MarketingHeader: public navigation and trial action; readable on dark surfaces, responsive, accessible, logo visible.
- Marketing sections: reuse cf-* classes in app/cutflow-brand.css and shared tokens/spacing.
- StorefrontIdentity and BookingWizard: preserve booking logic and branding inputs; use barber portrait and independent logo with appropriate fallback, accent tokens and stable image dimensions. Inspect app/storefront-theme.css before changing styles.
- Dashboard: shared authenticated components can be reviewed under an explicitly authorized product audit; preserve functionality, permissions and business logic.

## Interactive components
Use native button for actions and anchor/link for navigation. One clear primary action per decision area. Shared variants: primary, secondary, tertiary/ghost, text, destructive and icon-only. Primary height typically 44–56px, secondary 40–48px, compact desktop 32–40px; touch targets at least 44x44 CSS px as a project goal, with documented accessible exceptions. Typical icon 16–24px, horizontal padding 16–24px; adapt intentionally. Labels name the action. All controls have appropriate default, hover, focus-visible, pressed, selected, loading, disabled and outcome feedback as applicable. Prevent duplicate submissions, preserve labels during loading, avoid layout shifts and provide accessible names for icon-only controls. No dead CTA or misleading affordance.

## Navigation and overlays
Responsive header/sidebar/bottom nav reflect active routes, use meaningful labels and preserve access to essential actions. Support keyboard, Escape where appropriate, focus return, modal focus containment, scroll lock and accessible names. Do not nest modals. Use progressive disclosure for advanced or destructive actions, not to hide essential features. Sticky regions must not obscure focused elements or content. Carousels, when applicable, use the established four-second cadence with pause controls, keyboard and reduced-motion support.

## Forms, tables and feedback
Every input has one visible associated label, appropriate type/autocomplete/input mode, necessary required indication, inline validation and accessible error association. Preserve recoverable input, avoid duplicate submissions, report success and offer safe recovery. Use accessible contextual help only where it adds value.
Data views: initial/loading, empty, populated, partial, error/retry, offline, permission-restricted and success states as applicable. Use a single layout-matched skeleton per loading region when useful; otherwise choose simple feedback. Announce important status changes. Empty states give a useful next action if one exists.
Tables/cards: prioritize information, readable responsive layout, accessible clickable rows and distinct nested controls. Persist shareable filters in URL where suitable. Only use horizontal table scrolling where the two-dimensional data truly needs it; ensure keyboard access and no page overflow.
Destructive actions need meaningful confirmation or recovery. No deceptive urgency or hidden charges.

## Theming and assets
Platform components use semantic tokens. Customer-facing storefront/booking components inherit barber accent and contrast-safe derivatives, not hardcoded platform lime; retain semantic feedback colors. Ensure variants, focus, selected and disabled states work across accents. Use SVG icons consistently; no emojis. Image dimensions/crops must be stable and preserve branding. Glass cards are approved only where DESIGN.md describes them and must have accessible contrast and fallback.

## Component acceptance
Test actual action/destination, keyboard and touch, all applicable states, text zoom, mobile/desktop, and visual consistency. Shared fixes precede local overrides. Record exceptions and regressions in QA.md or the audit report.
