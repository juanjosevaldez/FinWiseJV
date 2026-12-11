# 14 — Development Roadmap

🧭 Durations assume a small team (one human owner + AI development agents) and are indicative. Each phase ends with exit criteria checked against [12](12-testing-and-accessibility.md).

## Phase 0 — Foundations (this stage + setup)
- ✅ Research and planning docs (this folder).
- Create `.claude/agents/*.md` for the eight agents ([09](09-agent-console.md) §3).
- Repository setup: Vite + React + TS + Tailwind scaffold, ESLint/Prettier, Vitest, Playwright, GitHub Actions CI, `.gitignore` with `.env*`, `SECURITY.md`, CODEOWNERS.
- **Configure branch protection/rulesets on `main`** (currently unprotected).
- Connect Netlify to the repo (Free plan), Deploy Previews on PRs.
- **Exit:** CI green on an empty app; Deploy Preview works; branch protection active.

## Phase 1 — Core personal finance app + installable PWA (≈ 6–8 weeks)
1. Design system tokens, layout, bottom navigation, dark mode, i18n framework (EN default, ES, PT).
2. Finance engine (`src/lib/finance`) with all formulas and test vectors **first** (test-driven).
3. Data layer: repository interface; demo adapter (seed data); guest adapter (Dexie).
4. Onboarding; demo mode; guest mode with export/import and delete.
5. Transactions (manual), categories, CSV import wizard.
6. Dashboard + charts (with accessible summaries/tables).
7. Budgets; savings goals + simulator; health score; calculators; debt snowball/avalanche.
8. Rule-based Insight Engine (no AI).
9. Education hub (8 lessons, 3 languages).
10. PWA: manifest, icons, service worker (shell only), install UX for Android/iOS.
11. Legal pages: privacy policy, terms, disclaimers.
12. **Optional within Phase 1 (1.5): Supabase accounts + cloud sync**, with RLS and the test matrix, account deletion and export.
- **Exit:** all Phase 1 acceptance criteria; Lighthouse ≥ 90; axe clean; installable on iOS + Android; finance coverage 100%; $0 running cost.

## Phase 2 — Advanced analytics, financial APIs, economic information (≈ 4 weeks)
1. Netlify Functions: `market-fx` (Frankfurter), scheduled `market-indicators` (FRED/BLS, cached in Blobs).
2. Markets & Economy screen: exchange rates + converter, inflation (CPI YoY), policy and mortgage rates, with attributions and the FRED notice/terms link.
3. Inflation-adjusted views (real values) and multi-currency reporting.
4. Advanced analytics: month-over-month comparisons, trends, recurring-expense detection, cash-flow forecast (simple deterministic projection).
5. Optional crypto widget (CoinGecko) **only after** the license is confirmed; stocks remain deferred unless a licensed source is chosen.
6. Rate limiting and caching headers; error fallbacks.
- **Exit:** market features degrade gracefully when APIs fail; license notices in place; credit usage within plan.

## Phase 3 — AI financial assistant + personalized education (≈ 4–5 weeks)
1. Spike: streaming vs structured outputs; Haiku vs Sonnet quality and cost on the eval set.
2. `assistant` function: auth, consent check, minimization/redaction, tools = finance engine, streaming, numeric verification, refusal handling, quotas and global budget.
3. Consent UX, data preview, disclaimers, settings to revoke.
4. Personalized education: lessons suggested by insights and score components.
5. Eval suite (EN/ES/PT, adversarial) in CI for assistant changes.
- **Exit:** 100% safety eval pass; no-invented-numbers check ≥ 95%; cost/message within target; assistant fully optional.

## Phase 4 — Admin Agent Console, multi-agent development, future improvements (≈ 5–6 weeks)
1. Admin role + MFA (TOTP) + `admin` schema + audit log.
2. Agent list from `.claude/agents` (GitHub contents API), agent chat, task assignment.
3. Background job runner with checkpointing, polling UI, cost caps.
4. Proposal validation (path allow-list, secrets scan), diff viewer, approve/reject.
5. GitHub integration (fine-grained PAT → GitHub App), branch + PR creation.
6. CI: protected-path check, security scans; required checks on `main`; release-train deploys.
7. Evaluate Managed Agents / Claude Code Actions alternatives.
8. Future: household sharing, reminders/push, receipt OCR, Capacitor wrapper evaluation, open-banking (separate compliance track).
- **Exit:** all Agent Console acceptance criteria; penetration-style review of admin endpoints; no path for an agent to reach user data or bypass approval.

## Timeline view

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title FinWise roadmap (indicative)
  section Phase 0
  Setup & agents           :p0, 2027-01-04, 2w
  section Phase 1
  Core app + PWA           :p1, after p0, 8w
  Cloud sync (1.5)         :p15, after p1, 2w
  section Phase 2
  APIs & analytics         :p2, after p15, 4w
  section Phase 3
  AI assistant             :p3, after p2, 5w
  section Phase 4
  Agent Console            :p4, after p3, 6w
```

## Dependencies and risks
- Phase 3 depends on legal review of disclaimers and consent text.
- Phase 4 depends on branch protection, CODEOWNERS and the GitHub App/PAT setup by the human owner.
- The Netlify credit budget affects deploy frequency in every phase.

## Unresolved decisions
- ❓ Whether cloud sync is part of the public MVP or follows it.
- ❓ Start date and team capacity.
