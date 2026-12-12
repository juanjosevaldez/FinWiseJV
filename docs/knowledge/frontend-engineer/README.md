# Pixel — `frontend-engineer` knowledge

**Purpose:** build the MVP screens to the design specs, mobile-first.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. MVP screens (from doc 14 Phase 1, D19)
5 tabs: **Home, Transactions, Budget, Goals, Assistant** (`CLAUDE.md`; doc 11 §3).

| Area | In MVP | Notes |
|---|---|---|
| Onboarding (language, currency, mode) | ✅ | ≤ 3 steps (doc 12 §3) |
| Demo mode with "Demo data — fictional" banner | ✅ | loads < 3 s on mid-range 4G |
| Transactions list (fictional) | ✅ | manual entry and CSV import **after** MVP |
| Dashboard + charts with summary and table view | ✅ | |
| Budgets, savings goals, health score, calculators, debt tool | ✅ | numbers only from `src/lib/finance` |
| Rule-based insights / assistant | ✅ (rule-based) | Insight owns logic |
| Education hub | ✅ | content by Keynes; copy by Wren |
| Guest mode, export, delete | ❌ after MVP | |
| Sign-in, sync, market data | ❌ after MVP | |

## 2. Component inventory (🧭 starting list; Sable/Wren specs win)
App shell · bottom tab bar · top bar · card · list row · amount (Intl currency, minus sign + word) · progress bar with text status · chart wrapper (`<figure>` + caption + "View as table") · form field with inline error · button (primary 44×44) · banner (demo notice) · empty/loading/error states · sheet/dialog.

## 3. Fictional demo data
❓ Shape to agree with Keynes (values) and Verity (fixtures) before building screens; one source used by both app and tests.

## 4. Rules to remember
Text from locale files; numbers via `Intl`; no formulas in components; ≥ 24×24 targets (44×44 primary); 0 serious/critical axe issues. Details: skill `frontend-conventions`, doc 11 §5.
