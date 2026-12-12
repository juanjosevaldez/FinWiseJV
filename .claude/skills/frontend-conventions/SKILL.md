---
name: frontend-conventions
description: FinWise React + TypeScript + Tailwind + Recharts conventions - folder structure, components, state, forms, data layer, charts and bundle budget. Use when writing or reviewing frontend code.
user-invocable: false
metadata:
  owner: frontend-engineer
  covers: "React; TypeScript; Tailwind CSS and design-token implementation; data visualization (Recharts)"
---

# Frontend conventions (owner: Pixel; TypeScript standards: Blueprint)

Sources: `docs/06-technical-architecture.md` §5, `docs/11-ui-ux-design.md`, `docs/05-pwa-requirements.md` §6.

## Structure (🧭 until the scaffold ADR confirms it)
```
src/app/          shell, routing, providers
src/features/<x>/ screens + feature components (transactions, budget, goals, assistant, education, markets)
src/components/   shared, presentational UI
src/lib/finance/  pure finance engine (Keynes)      src/lib/insights/ rule engine (Insight)
src/lib/data/     repository interface + adapters (demo, local Dexie, supabase)
src/lib/i18n/     i18next setup                     src/styles/ Tailwind + tokens
```

## TypeScript
`strict: true`, no `any` (use `unknown` + Zod), no non-null assertions on external data. Domain types for money (`Cents` branded number), dates (ISO strings) and IDs.

## React
- Function components and hooks; keep components presentational, logic in hooks or `src/lib`.
- Components never compute financial figures; they call the engine.
- Data access only through the repository interface (works in demo, guest and account modes).
- Forms: controlled inputs + Zod schemas; numeric inputs accept locale formats and convert to cents.
- Code-split by route; lazy-load charts and heavy screens. Initial JS ≤ 200 KB gzipped.

## Tailwind
Use tokens from `src/styles/tokens*` (owned by Sable): `brand-*`, `ink-*`, semantic `danger`/`warning`. No raw hex values in components. Dark mode via the `dark` class. Respect `prefers-reduced-motion` and safe-area insets.

## Charts (Recharts)
Every chart has a text summary and an accessible data table toggle; color is never the only signal (labels/patterns); amounts use tabular numerals; axis labels localized; keep to 1–2 series on mobile.

## Done means
- [ ] Type-checks, lints, unit tests pass; no console errors
- [ ] Works at 360 px wide, with keyboard and screen reader basics
- [ ] All text from locale files; numbers via Intl
- [ ] No new dependency without Blueprint + Sentinel review (permissive license, zero-cost)
