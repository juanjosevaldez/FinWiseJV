# Wren — `ux-designer-apple-hig` knowledge

**Purpose:** simple, friendly, accessible journeys for people anxious about money.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. MVP journeys (🧭; D19, fictional data)
1. **First open → onboarding:** pick language (EN default), currency (USD default), confirm 18+ and "educational prototype" notice → land on Home. ≤ 3 steps.
2. **Explore demo:** Home shows the month's income, expenses, balance, savings and health score with a "Demo data — fictional" banner.
3. **Check spending:** Transactions → filter by category → chart with summary and "View as table".
4. **Budget:** see category progress with text status; warning at 80 %, over-budget at > 100 % (doc 12 §3).
5. **Goal:** open a savings goal → simulator shows time to goal / required contribution.
6. **Learn:** tap a term (APR, DTI…) → education lesson.
7. **Ask:** Assistant tab → rule-based answers from engine results.
Not in MVP: sign-in, guest data entry, CSV import, export/delete of own data.

## 2. WCAG 2.2 AA criteria by MVP screen
Source: doc 11 §5 (✅ w3.org/TR/WCAG22). All screens: 1.4.3, 1.4.11, 1.4.1, 1.4.4/1.4.10 (200 % zoom, 320 px), 2.1.1, 2.4.7, 2.4.11, 2.5.8, 3.2.6 (help in the same place), 4.1.2, `lang`, reduced motion.

| Screen | Extra criteria to check |
|---|---|
| Onboarding | 3.3.1–3.3.2 labels and errors; 3.3.7 redundant entry |
| Home / charts | chart rules (doc 11 §5 "Accessible financial charts"); 4.1.3 status messages |
| Transactions | 2.4.11 focus not hidden by bottom nav; 2.5.7 no drag-only actions |
| Budget / Goals / calculators | 3.3.1–3.3.4 input errors; text + icon status (1.4.1) |
| Assistant | 4.1.3 live region for new answers |
| 3.3.8 accessible authentication | ❌ after MVP (no sign-in) |

## 3. Copy rules
Plain language (~8th-grade EN), friendly and non-judgmental; ES neutral Latin American with *tú*, PT Brazilian with *você* (🧭, ❓ confirm, doc 11 §6). Keep ES/PT keys from day one (D17).

## 4. To fill
- [ ] `docs/ux/` journey specs with final EN copy
- [ ] Approved terms list (EN) shared with Keynes's glossary
