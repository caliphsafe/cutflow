# Cutflow component contracts

## `Logo`

Uses the approved SVG lockup or compact mark from `/public/brand`. `theme` controls the light or dark asset and `compact` selects the mark-only version. The component must remain a link to the supplied `href`.

## `MarketingHeader`

Provides the public navigation and trial action. It must remain readable on dark surfaces, work on small screens, and keep the product logo visible.

## Marketing sections

Homepage sections use the `cf-*` classes in `app/cutflow-brand.css`. New sections should use existing tokens and spacing patterns instead of adding one-off colors or competing visual systems.

## Product surfaces

Authenticated dashboard components are intentionally outside this redesign. Changes to them require a separate product UX review.
