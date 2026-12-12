# 14 — Development Roadmap (Zero-Cost Edition)

> **Governing policy:** [zero-cost-policy.md](zero-cost-policy.md). Every phase is built, tested, deployed and operated at **US$0**. Every phase exit includes the **zero-cost gate** below. Paid features (Claude API assistant, live Agent Console) are **optional tracks that stay disabled** unless the PO amends the policy.

🧭 Durations assume a small team (one human owner + AI development agents working within the PO's existing Claude Code plan) and are indicative. Usage limits on that plan can stretch timelines; the plan is never topped up with paid usage. Each phase ends with exit criteria checked against [12](12-testing-and-accessibility.md).

## Zero-cost gate (applies to every phase exit)
- No billing activated anywhere: no payment method, upgrade, credit pack, auto-recharge or paid add-on (PO confirms on the dashboards).
- Netlify credits for the month ≤ 80% (240) and production deploys ≤ 4 (+1 hotfix).
- Supabase within quotas, no restriction notices.
- All tests pass with paid flags **off** (`AI_PROVIDER=none`, `AGENT_CONSOLE_MODE=off`, `MARKET_CRYPTO_ENABLED=false`).
- New dependencies are open source with permissive licenses; no new external services outside the approved register.

## Phase 0 — Foundations (setup)
- ✅ Research and planning docs (this folder), expert roster, zero-cost policy.
- Security prerequisites P1–P12 ([security-prerequisites-guide.md](security-prerequisites-guide.md)), all on free GitHub features. Baseline files are in review in a separate PR.
- ✅ (2026-12-12, merged in PR #3; models and personalities refined in [agent-brains.md](agent-brains.md)) 15 project subagents in `.claude/agents/`, 17 shared skills in `.claude/skills/`, path and command guard hooks in `.claude/hooks/`, and the root `CLAUDE.md` ([expert-roster.md](expert-roster.md) §12).
- Repository scaffold: Vite + React + TS + Tailwind, ESLint/Prettier, Vitest, Playwright, GitHub Actions CI (public repo → free minutes).
- Connect Netlify (Free) to the repo on a **`*.netlify.app` subdomain**; Deploy Previews on PRs (0 credits).
- Feature-flag skeleton with free defaults; CI job that runs tests with paid flags off.
- Usage-monitoring setup: daily `/api/health` check workflow (free on a public repo); `docs/ops/usage-log.md` template.
- **Exit:** CI green on an empty app; Deploy Preview works; branch protection active; zero-cost gate.

## Phase 1 — Core personal finance app + installable PWA (≈ 6–8 weeks)

> **MVP scope (PO decision D19, 2026-12-12).** The first release is a **frontend prototype with fictional financial data**: no authentication, no cloud database, no banking integrations, no paid APIs, and no external API calls required. Priority: beautiful, simple, friendly, professional, mobile-first, free. United States first, **USD default**, EN first with ES/PT kept in the i18n design (D17). Items below marked *(after MVP)* wait for a later PO decision. Security work is limited to the existing controls until production deployment or real user data require more (D19).

1. Design system tokens, layout, bottom navigation, dark mode, i18n framework (EN default, ES, PT). System font stack or self-hosted OFL font; Lucide icons.
2. Finance engine (`src/lib/finance`) with all formulas and test vectors **first** (test-driven). Runs entirely in the browser.
3. Data layer: repository interface; **demo adapter with fictional seed data (MVP)**; guest adapter with on-device storage (Dexie) *(after MVP)*.
4. Onboarding; demo mode **(MVP)**; guest mode with export/import and delete *(after MVP)*.
5. Transactions and categories on fictional data **(MVP)**; manual entry of the user's own data and the CSV import wizard (parsed locally in a Web Worker) *(after MVP)*.
6. Dashboard + charts (with accessible summaries/tables).
7. Budgets; savings goals + simulator; health score; calculators; debt snowball/avalanche.
8. Rule-based Insight Engine (local, no AI).
9. Education hub (8 lessons, 3 languages).
10. PWA: manifest, icons, service worker that **precaches the app shell** so installed users keep working during a Netlify pause; install UX for Android/iOS (no app-store fees).
11. Legal pages from the drafts in [legal/](legal/README.md): privacy policy, terms, disclaimers, an "Educational prototype" label, and section A of the [legal review checklist](legal/legal-review-checklist.md) (PO decision D13). No paid legal review.
12. **Phase 1.5 (after MVP, optional): Supabase accounts + cloud sync** on Supabase Free, with RLS and the test matrix, account deletion and export. **Google OAuth sign-in** (PO decision D11; scopes `openid`, `email`, `profile` only; no SMTP or paid email). Demo mode stays available without registration. Backup, recovery and reactivation follow [ops/supabase-backup-recovery.md](ops/supabase-backup-recovery.md) (D12). Sync degrades gracefully when Supabase pauses or restricts (local-first, queued changes).
- **Exit:** all Phase 1 acceptance criteria; Lighthouse ≥ 90; axe clean; installable on iOS + Android; finance coverage 100%; offline test with network blocked passes; zero-cost gate.

## Phase 2 — Advanced analytics, free financial APIs, economic information (≈ 4 weeks)
1. Netlify Functions: `market-fx` (**Frankfurter**, no key — primary) and scheduled `market-indicators` (**FRED** — primary; BLS/Treasury only as fallbacks), cached in Blobs (PO decision D3).
2. Markets & Economy screen: exchange rates + converter, inflation (CPI YoY), policy and mortgage rates, with attributions and the FRED notice/terms link.
3. Inflation-adjusted views (real values) and multi-currency reporting — computed locally.
4. Advanced analytics: month-over-month comparisons, trends, recurring-expense detection, cash-flow forecast (deterministic) — computed locally.
5. Caching at three levels (CDN headers, Blobs, IndexedDB) with "last updated" labels; circuit breakers and backoff.
6. Crypto widget stays **off** (CoinGecko terms ❓); stocks are out of scope (no licensed free source).
- **Exit:** market features degrade gracefully when APIs fail; license notices in place; function credits within budget; zero-cost gate.

## Phase 3 — Rule-based financial assistant + personalized education (≈ 4 weeks)
1. **Rule-based assistant** (the default and free assistant): a conversational screen that answers from local data using intents, templates and the finance engine — e.g., "Why is my score 69?", "How long until my emergency fund is full?", "What if I pay $100 more on Card A?". EN/ES/PT; works offline.
2. Explanations sourced from Keynes's approved templates ([08 §2](08-ai-financial-assistant.md)); every number comes from the engine.
3. Personalized education: lessons suggested by insights and score components.
4. Safety: no securities recommendations, no guarantees, clear disclaimers; same refusal rules as the AI design ([08](08-ai-financial-assistant.md)).
5. **Optional track 3B (disabled): Claude adapter.** Only the interface and mocked tests may be built (`AI_PROVIDER=none` by default). No API key, no live calls, no evals against the paid API. Activation needs a PO policy amendment ([zero-cost-policy §9](zero-cost-policy.md)).
- **Exit:** assistant answers the agreed intent list in 3 languages; numbers match the engine exactly; works offline; app fully functional with AI off; zero-cost gate.

## Phase 4 — Multi-agent development workflow and future improvements (≈ 3–4 weeks)
1. **Development workflow at $0:** agents work through Claude Code (existing plan) and GitHub PRs — branch → PR → mandatory reviews → CI → PO merge → Netlify deploy from `main` ([expert-roster §7](expert-roster.md)). No in-app console is needed for this.
2. Hardening: required status checks, CodeQL (free on public repos), protected-path CI check, release-train automation that counts deploys.
3. Ops: monthly usage review, free-tier re-verification each quarter, incident runbook.
4. **Track 4B (postponed): live Agent Console** ([09](09-agent-console.md)). **Postponed until the core application is functional** (PO decision D6), so no earlier than the Phase 3 exit. It needs the Claude API (paid), so starting it also needs the PO's explicit approval; `AGENT_CONSOLE_MODE=off` until then. GitHub access would use a fine-grained personal access token created only when necessary and restricted to this repository (D7).
5. Future (each needs a zero-cost review first): household sharing, reminders/push, receipt OCR, Capacitor wrapper evaluation, open-banking (separate compliance track, paid → not allowed under the current policy).
- **Exit:** workflow documented and used for at least one full release; no agent can deploy or merge; zero-cost gate.

## Timeline view

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title FinWise roadmap (indicative, zero-cost)
  section Phase 0
  Setup, agents, guardrails :p0, 2027-01-04, 2w
  section Phase 1
  Core app + PWA            :p1, after p0, 8w
  Cloud sync (1.5, optional):p15, after p1, 2w
  section Phase 2
  Free APIs & analytics     :p2, after p15, 4w
  section Phase 3
  Rule-based assistant      :p3, after p2, 4w
  section Phase 4
  Dev workflow & hardening  :p4, after p3, 3w
```

## Dependencies and risks
- Claude Code plan usage limits may slow agent work; Atlas schedules around resets (no paid top-ups).
- Netlify's 300-credit limit caps deploy frequency and supports roughly 2,000 MAU ([13 §3](13-cost-analysis.md)).
- Supabase Free: 500 MB DB, inactivity pause, no backups, 2 auth emails/hour ([13 §4](13-cost-analysis.md)).
- No paid legal review: FinWise ships as an **educational prototype**; broader public use with real customer financial data waits for section B of the [legal review checklist](legal/legal-review-checklist.md) (D13).
- Track 4B waits for a functional core app and explicit PO approval; track 3B needs a policy amendment. Neither is scheduled.

## Unresolved decisions
- ❓ Whether cloud sync (1.5) is part of the public MVP or follows it.
- ❓ Start date and the PO's available review time.
- ❓ Intent list for the rule-based assistant (Insight + Keynes + Wren to propose).
