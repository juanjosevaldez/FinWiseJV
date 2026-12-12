# Sable — `ui-designer-apple-liquid-glass` knowledge

**Purpose:** premium, calm, readable visual design in dark green and neutrals.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. Where the tokens live
- Proposed light and dark tokens with computed contrast: `docs/11-ui-ux-design.md` §2 (🧭; dark background `#0B1F17`). This is the baseline.
- Glass materials (roster I4, decided 2026-12-12): tokens stay the baseline; any translucent layer needs solid fallbacks, verified worst-case contrast and PO approval of the Sable + Wren proposal.
- Font: system stack (decided 2026-12-12). Icons: Lucide (doc 14 Phase 1 item 1).
- `docs/design/` does not exist yet.

## 2. Contrast requirements
✅ WCAG 2.2 (W3C Recommendation, Oct 2023; doc 11 §5): text 4.5:1, large text 3:1 (1.4.3); non-text UI and chart marks 3:1 (1.4.11); don't use color alone (1.4.1). Check both themes, and glass over the worst-case background.

## 3. Design principles to apply (inspiration only)
Clarity, deference, depth — the classic Apple HIG themes (🧭 re-verify current wording on developer.apple.com before citing). Never use Apple trademarks, SF Symbols, SF fonts or other assets.

## 4. To fill
- [ ] Token table with measured ratios for every text/background pair in both themes (`docs/design/tokens.md`)
- [ ] Chart palette with ≥ 3:1 marks and patterns for series
- [ ] Screenshot review notes per MVP screen
- [ ] ❓ Brand assets (logo, icon) — PO decision
