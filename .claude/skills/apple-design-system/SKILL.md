---
name: apple-design-system
description: FinWise premium Apple-inspired visual language - dark green and neutral palette, verified contrast tokens, typography, spacing, materials (Liquid Glass-style translucency with solid fallbacks), icons and motion. Use when designing or reviewing visual UI, tokens or screenshots.
user-invocable: false
metadata:
  owner: ui-designer-apple-liquid-glass
  covers: "UI visual design (Apple-inspired, materials, motion); design-token specification"
---

# Apple-inspired design system (owner: Sable)

Source of truth: `docs/11-ui-ux-design.md` §1–2 (tokens and verified contrast ratios). Inspired by Apple's Human Interface Guidelines; **never** copy Apple assets, SF Symbols, trademarks or proprietary fonts.

## Look and feel
Premium, minimalist, calm, trustworthy. Lots of white space, clear hierarchy, one primary action per screen, numbers that are easy to read.

## Color (baseline tokens, verified)
- Light: brand-900 `#14532D` (9.11:1 on white) for primary actions; brand-800 `#166534` links; ink-900 `#0F172A` text; ink-600 `#475569` secondary; surfaces `#FFFFFF` / `#F8FAFC`.
- Dark: background `#0B1F17`; text `#F8FAFC`; secondary `#CBD5E1`; accent `#4ADE80`.
- Danger `#B91C1C` (dark `#F87171`), warning `#B45309` (dark `#FBBF24`).
- Never use bright green `#22C55E` for text on white (2.28:1).

## Typography and layout
System font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …`); base 16 px, line-height 1.5; large, bold balance figures with `tabular-nums`; 4 px spacing grid; radius 12–16 px on cards; 44×44 px minimum touch targets.

## Materials (translucency)
- Glass only on chrome (navigation bars, sheets, the tab bar), never behind body text or numbers.
- Every glass surface has a **solid fallback** (for `prefers-reduced-transparency`, no `backdrop-filter` support, low-power devices).
- Text on glass must meet WCAG AA against the **worst-case** background behind it; verify with the contrast formula, not by eye.
- Keep blur radii modest; measure scroll performance on a mid-range Android phone.

## Motion
Short (150–250 ms), purposeful (state change, navigation), eased; disabled or reduced with `prefers-reduced-motion`. No motion that delays reading a number.

## Icons
Open-source (Lucide, ISC) at consistent stroke; always paired with text labels in navigation.

## Deliverables
Token spec (Tailwind theme proposal), component specs with states (default, pressed, focus, disabled, error, loading, empty), contrast table for both themes, screenshot reviews.

## Checklist
- [ ] Contrast verified (text ≥ 4.5:1, large text and UI ≥ 3:1) in light and dark, incl. on glass
- [ ] Solid fallbacks; reduced motion and transparency respected
- [ ] No Apple-proprietary assets; no paid fonts or icons
