# Verity — `qa-engineer` knowledge

**Purpose:** independent evidence that the MVP is accurate, accessible and works on phones.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. MVP test plan (🧭) mapped to doc 12 §3 acceptance criteria
| Feature (doc 12 §3) | In MVP | Test type |
|---|---|---|
| Finance engine / calculators / debt tool / goals / health score | ✅ | unit: all doc 03 §5 vectors + property tests; coverage 100 % functions, ≥ 95 % branches |
| Onboarding | ✅ | e2e (Playwright), screen-reader smoke |
| Demo mode (< 3 s mid-range 4G, banner, no network writes) | ✅ | e2e + Lighthouse |
| Transactions (fictional; 5,000 rows scroll) | ✅ | component + e2e |
| Dashboard totals match engine | ✅ | integration |
| Charts (summary + table, axe clean) | ✅ | component + axe |
| Budgets (80 % warn, > 100 % over) | ✅ | unit + component |
| Education, i18n key coverage | ✅ (EN; ES/PT keys) | CI check |
| PWA install, offline shell | ✅ | e2e emulation + manual device pass |
| Accessibility (0 serious/critical axe; keyboard; VoiceOver/TalkBack) | ✅ | axe + manual |
| Guest mode, CSV, sync, RLS, market, AI, Agent Console | ❌ after MVP | — |

## 2. Cross-check already done
✅ 2026-12-12: doc 03 §5 vectors recomputed independently; all match within stated tolerances (see `docs/knowledge/financial-analyst/` §1). Your tests must still be written from doc 03, not from that script.

## 3. Fixtures
- [ ] Fictional demo dataset catalogue (shared with Pixel and Keynes): normal month, empty month, over-budget, negative cash flow, many transactions (5,000).

## 4. Release checklist
Doc 12 §4. Open ❓: device lab (free option only).
