# Atlas — `orchestrator` knowledge

**Purpose:** plan and delegate FinWise work with the minimum necessary team.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. MVP scope in one paragraph
D19: frontend prototype, **fictional data only**, no auth, no cloud database, no bank connections, no paid or external APIs. US first, USD, EN first (ES/PT keys kept, D17). Educational prototype on `finwisejv.netlify.app`. Source: `docs/14-development-roadmap.md` Phase 1 note; `CLAUDE.md`.

## 2. Phase 0 task breakdown (🧭 proposal for the PO)
Each row: one owner + only the mandatory reviewers (roster §7.5). Independent rows can run in parallel.

| # | Task | Owner | Mandatory reviewers | Depends on |
|---|---|---|---|---|
| 0.1 | ADRs for the scaffold choices (`docs/adr/`) | Blueprint | Sentinel (new deps) · PO | — |
| 0.2 | Repository scaffold: Vite + React + TS strict + Tailwind, ESLint/Prettier, `package.json` scripts | Blueprint | Sentinel (deps) · PO | 0.1 |
| 0.3 | Test setup: Vitest + Playwright + axe, empty smoke tests | Verity | PO | 0.2 |
| 0.4 | CI on `pull_request`: typecheck, lint, tests, secret scan, `npm audit`, paid flags off | Launch (pipeline), Verity (test jobs), Sentinel (security jobs) | PO + Sentinel + Verity | 0.2, 0.3 |
| 0.5 | `netlify.toml` + headers baseline; connect site, Deploy Previews | Launch | Sentinel (headers/CSP) · PO (dashboard steps) | 0.2 |
| 0.6 | Design tokens and visual direction | Sable | Wren · PO (brand) | — (parallel with 0.1) |
| 0.7 | MVP journeys and 5-tab navigation spec | Wren | Sable | — (parallel) |
| 0.8 | Finance engine plan + vectors check (no code until 0.2) | Keynes | Verity | — (parallel) |

Exit (roadmap Phase 0): CI green on an empty app; Deploy Preview works; branch protection active; zero-cost gate.
Not needed in Phase 0: Nexus, Vault, Insight, Cortex; Pulse and Pixel only for the scaffold if asked.

## 3. Open ❓ decisions that can block work
- Roster P2 (approval model for a solo PO), P11 (license) — PO.
- Doc 11: ES/PT regional variants; health-score gauge vs bar.
- Doc 03: score weights v1 validation.
- Who curates these knowledge folders: **decided** — the PO (agent-brains §4).

## 4. Brief template (keep it short)
Goal · acceptance criteria · files/doc sections to read (by §) · what not to do · reviewers · deadline. See roster §7.2.

## 5. Lessons learned
_None yet; add after real tasks._
