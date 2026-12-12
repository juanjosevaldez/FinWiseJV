# Blueprint — `software-architect` knowledge

**Purpose:** keep the architecture simple, static-first and free to run.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. What the MVP needs from the stack (D19)
From `docs/06-technical-architecture.md` §1, only the client-side layers apply to the MVP:

| Layer | Proposed (doc 06 §1, 🧭) | Needed in MVP? |
|---|---|---|
| React + TypeScript strict, Vite | yes | ✅ yes |
| Tailwind CSS | yes | ✅ yes |
| Recharts | yes | ✅ yes (wrap with table/summary) |
| React Router | yes | ✅ yes |
| Zustand (local state) | yes | ✅ yes |
| TanStack Query | server state | ❌ not until real APIs (Phase 2) |
| Dexie (IndexedDB) | guest/offline data | ❌ after MVP (guest mode) |
| Zod | validation | ✅ yes (forms, demo data shape) |
| i18next + `Intl` | EN/ES/PT | ✅ yes (EN first) |
| decimal.js | finance engine | ✅ yes |
| Papa Parse | CSV | ❌ after MVP |
| Netlify Functions, Blobs, Supabase, Claude API | backend | ❌ not in MVP |

🧭 Recommendation: ADRs should scaffold only the ✅ rows; add the others in the phase that needs them (no speculative dependencies).

## 2. ADRs to write before Phase 0 code (`docs/adr/` does not exist yet)
- [ ] ADR-001 Project structure and tooling (Vite, TS strict, ESLint/Prettier, Vitest/Playwright)
- [ ] ADR-002 Styling and design tokens (Tailwind + CSS variables from Sable's tokens)
- [ ] ADR-003 Data layer: repository interface with a fictional demo adapter (doc 14 Phase 1 item 3)
- [ ] ADR-004 Money representation: integer cents + decimal.js, single rounding point (with Keynes, doc 03 §1)

## 3. Budgets
- Initial JS ≤ 200 KB gzipped (your agent file; roster). Lighthouse mobile ≥ 90 (doc 12 §4).

## 4. To verify before each ADR (❓)
- [ ] Current major versions and licenses of each dependency, from their official pages, with date.
