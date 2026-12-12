---
name: ux-accessibility
description: FinWise UX and accessibility rules - mobile-first journeys, Apple HIG-inspired navigation and interaction patterns, WCAG 2.2 AA requirements, accessible financial charts and forms. Use when designing flows, building screens or reviewing usability and accessibility.
user-invocable: false
metadata:
  owner: ux-designer-apple-hig
  covers: "UX and interaction design (Apple HIG, cross-platform); accessibility (WCAG 2.2 AA, screen readers)"
---

# UX and accessibility (owner: Wren)

Sources: `docs/11-ui-ux-design.md` §1, §3–5, `docs/12-testing-and-accessibility.md` §3.

## Principles
Simple first: one main task per screen, progressive disclosure for detail, sensible defaults, undo instead of "are you sure?" where safe. Friendly empty states that say what to do next. Ordinary people should understand every number on screen without help.

## Navigation (mobile-first)
Bottom tab bar with 5 labeled items: **Home, Transactions, Budget, Goals, Assistant** (icons + text). Education, Markets and Settings reachable from Home/profile. Back behavior predictable; deep links work; no hidden gestures as the only way to do something.

## Key journeys to keep short
Onboarding (language → currency → demo / guest / account) in ≤ 3 steps; quick-add transaction in ≤ 3 taps; CSV import as a guided wizard with a preview and undo; budget setup with suggested categories; goal creation with the simulator visible.

## Accessibility (WCAG 2.2 AA, minimum)
- Contrast: text ≥ 4.5:1, large text and UI components ≥ 3:1 (both themes).
- Touch targets ≥ 44×44 px (≥ 24×24 px is the AA floor; we use 44); spacing between targets.
- Full keyboard use; visible focus (≥ 2 px, never removed); logical focus order; focus not hidden behind sticky bars (2.4.11).
- Semantic HTML first; ARIA only when needed; every input has a visible label; errors described in text and linked to the field.
- Text resizes to 200% without loss; layout reflows at 320 px; respects `prefers-reduced-motion`.
- No time limits; no drag-only interactions (2.5.7); help in a consistent place (3.2.6).
- Amounts read correctly by screen readers ("minus 210 dollars", not "-$210"); signs never conveyed by color alone.

## Accessible charts
Title + one-sentence summary ("Spending is down 12% from last month"), data table alternative, labels instead of legend-only color, patterns or direct labels for series.

## Review checklist
- [ ] Flow tested on a 360 px phone and with VoiceOver/TalkBack basics
- [ ] axe: 0 serious/critical; manual keyboard pass
- [ ] Copy reviewed with the copy-i18n-education skill
- [ ] Empty, loading, error and offline states designed
