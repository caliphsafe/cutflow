# CutFlow design direction

## Brand
CutFlow is a focused operating system for independent barbers and small shops. The approved platform direction is dark, quiet and operational, with a continuous-flow CF mark and controlled lime accent. Use the approved SVG assets in public/brand.

## Platform tokens
- Ink: #151915
- Surface: #202620
- Surface raised: #2D342D
- Lime: #C8FF2E
- Fog: #E7EEE6
- Muted: #A8B4A7

The source of truth for reusable platform color tokens is public/brand/tokens.css. Inspect current CSS before changing token names. Consolidate stray values to semantic roles (surface, muted surface, text, muted text, border, accent, focus, success, warning, danger, disabled). Support existing light/dark modes. Document justified exceptions rather than inventing competing systems.

## Barber-owned storefront and booking
The customer's experience belongs to the barber's brand, not CutFlow's platform lime. Use the selected barber accent throughout applicable customer-facing buttons, links, selected controls, focus rings, navigation, calendar selections, highlights and booking feedback. Use contrast-safe derived foregrounds and subdued variants; do not recolor semantic error or warning states inappropriately. Test dark, light and extreme accent choices. Platform-owned branding stays distinct where necessary.
Support separate barber portrait, shop logo and optional cover/gallery assets. Show both portrait and logo when available; use meaningful fallbacks and correct crop/contain behavior. Preserve uploaded asset proportions and prevent layout shift.
The approved storefront direction is premium, booking-first, iOS-inspired glass cards: restrained translucent layering, readable surfaces, deliberate depth, strong typography, visible CTAs, and solid-color fallback. No distracting effects, excessive blur or decorative clutter. This is a storefront-specific exception to the generic no-unnecessary-glass rule. Maintain functional parity and accessibility.

## Layout and visual system
- Marketing: generous negative space, intentional left alignment, restrained borders, real product evidence, clear conversion path.
- Dashboard: calm operational density, direct actions, legible data, responsive navigation, limited cards and no redundant metrics.
- Booking: show barber identity, service, price, duration, availability, selected appointment and total clearly; minimize steps without losing necessary information.
- Use a documented 4px/8px spacing rhythm, cohesive type scale, consistent radii/elevation, and common icon sizes. Body copy generally 15–16px or larger, about 1.5 line height; preserve legibility and text zoom.
- Use intentional max widths, responsive grids, section hierarchy and consistent alignment. Avoid repeating generic hero/card grids. One dominant action per decision area.
- Mobile and desktop are distinct layouts with equivalent essential functionality. No overlap, clipping, unintended horizontal scroll, hidden controls or obstructed sticky actions. Honor safe areas, browser chrome, virtual keyboard, orientation and text resizing.
- Motion: short purposeful fades/transforms, reduced-motion support, no delay for decoration. Avoid unnecessary 3D or scroll effects.
- Media: reserve dimensions/aspect ratios, deliver responsive assets, use meaningful alternative text and avoid image text that cannot reflow.

## References and design review
Existing direction draws on premium barber software, modern financial product interfaces and high-quality SaaS landing pages for calm hierarchy, product evidence and direct conversion. The storefront additionally draws on iOS-style surface layering as explicitly approved. For major changes, research actual relevant products and document URLs, observed principles, selected primary and optional secondary reference, and rationale before coding. Refero Styles, CTA Gallery, Footer Design, Scrolltide, Apple HIG, Material Design, Nielsen Norman Group, Baymard where relevant, and WCAG 2.2 are useful references, not mandates to copy layouts/assets. Existing design approval should not be silently discarded.
