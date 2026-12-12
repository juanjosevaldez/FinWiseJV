# FinWise — Research & Planning Documentation

> **FinWise — Your Money, Made Simple.** A free, installable, privacy-first personal finance Progressive Web App (PWA) that combines budgeting, transparent financial health metrics, deterministic calculators, financial education and an optional AI assistant.

> **Zero-cost policy (2026-12-11):** FinWise's first version is designed, built, tested, deployed and operated at **US$0**. [zero-cost-policy.md](zero-cost-policy.md) is the official policy for every agent and overrides any cost assumption in the other documents.

This folder is the **foundational context** for the team of AI development agents (and humans) that will design, build, test, deploy and improve FinWise. Stage 1 is research and planning only — no application code has been written yet.

## How to read these documents

Every document separates three kinds of statements:

| Label | Meaning |
|---|---|
| **✅ Verified** | Checked against the official source listed, on the date given (research date: **2026-12-11**). Re-verify before relying on prices or limits — vendors change them. |
| **🧭 Proposed** | A design decision or recommendation made by this research. It can be changed by the product owner. |
| **❓ Unresolved** | An open question that needs a decision, legal advice or further testing. |

Nothing in these documents is legal, tax or investment advice. Regulatory sections are research notes to be reviewed by a qualified professional.

## Index

| # | Document | What it covers |
|---|---|---|
| 01 | [Business concept](01-business-concept.md) | Problem, vision, target audience, value proposition, business model, MVP, success metrics |
| 02 | [Market research](02-market-research.md) | Consumer financial challenges, competitor analysis, differentiation |
| 03 | [Financial methodology](03-financial-methodology.md) | Formulas, financial health score (0–100), worked examples, edge cases, test vectors |
| 04 | [API research](04-api-research.md) | Frankfurter, FRED, Alpha Vantage, CoinGecko, Supabase, Claude API, alternatives |
| 05 | [PWA requirements](05-pwa-requirements.md) | Installability on iPhone/Android, manifest, service worker, offline, Capacitor |
| 06 | [Technical architecture](06-technical-architecture.md) | React/TS/Vite/Tailwind/Recharts, Netlify Functions, data modes, diagrams |
| 07 | [Database design](07-database-design.md) | Supabase schema, Row Level Security, demo/guest/cloud modes |
| 08 | [AI financial assistant](08-ai-financial-assistant.md) | Rule-based assistant (default); optional Claude integration (disabled), consent, minimization |
| 09 | [Agent Console](09-agent-console.md) | Admin-only multi-agent development console (disabled by default under the zero-cost policy), approval workflow, GitHub integration |
| 10 | [Security & compliance](10-security-and-compliance.md) | OWASP controls, RLS, secrets, US privacy/consumer-protection considerations |
| 11 | [UI/UX design](11-ui-ux-design.md) | Design system, navigation, dark mode, WCAG 2.2 AA, accessible charts |
| 12 | [Testing & accessibility](12-testing-and-accessibility.md) | Test strategy, acceptance criteria per feature |
| 13 | [Cost analysis](13-cost-analysis.md) | Zero-cost edition: free-tier limits, capacity at 100 / 1,000 / 2,000 / 10,000 MAU, usage controls, paid options for reference |
| 14 | [Development roadmap](14-development-roadmap.md) | Zero-cost edition: Phases 0–4 with exit criteria and a zero-cost gate; optional disabled tracks 3B (Claude) and 4B (Agent Console) |
| 15 | [Business Model Canvas](15-business-model-canvas.md) | The nine building blocks |
| — | [**Zero-cost policy**](zero-cost-policy.md) | **Official, binding policy:** $0 budget, rules Z1–Z16, approved free stack, register of every external service (free-tier limits, hidden costs, free alternatives, status), usage budgets, fallbacks, feature flags, token economy, approval process |
| — | [Security prerequisites guide](security-prerequisites-guide.md) | Step-by-step instructions for the product owner to complete P1–P12 (rulesets, CODEOWNERS, Dependabot, Actions settings, Claude Code deny rules, 2FA, spend limits) |
| — | [`CLAUDE.md`](../CLAUDE.md) · [`.claude/agents/`](../.claude/agents) · [`.claude/skills/`](../.claude/skills) | Project instructions for every agent; the 15 subagent definitions; the 17 shared skills ([roster §12](expert-roster.md)) |
| — | [Legal drafts](legal/README.md) | Privacy policy, terms of use, financial disclaimers and the legal review checklist for the educational prototype (drafts, not legal advice) |
| — | [Supabase backup and recovery](ops/supabase-backup-recovery.md) | Manual backups, recovery, reactivation after an inactivity pause on Supabase Free |
| — | [Execution modes](agents/execution-modes.md) | How to run Atlas and the team so permissions and guards apply; limits in other environments; the real security controls |
| — | [Agent brains](agent-brains.md) | Each agent's model, effort, reason for the model, personality, professional behavior, expertise and knowledge-folder status |
| — | [Expert roster](expert-roster.md) | The 15-agent team (Atlas … Launch): profiles, skills matrix, file ownership, collaboration, escalation, phase activation, governance, repository security prerequisites, inconsistencies with doc 09 |

> **Team definition (2026-12-11):** [expert-roster.md](expert-roster.md) expands the eight agents proposed in [09 §3](09-agent-console.md) into a 15-agent team. It does **not** overwrite doc 09. Its §10 lists the inconsistencies (I1–I16; I11 and I14–I16 resolved by the zero-cost policy) that need product-owner decisions before doc 09, doc 11 and the Phase 0 roadmap are updated. Its §2 lists security prerequisites (P1–P12) that must be completed before agents write code.

> **Product owner decisions (2026-12-12)** ([zero-cost-policy §13](zero-cost-policy.md)): simple, friendly, professional, mobile-first app; Netlify, Supabase and GitHub Free only; **Frankfurter and FRED are the primary APIs**; no bank connections (manual entry and CSV import); deterministic calculations and rule-based insights instead of paid AI; the live Agent Console is **postponed until the core app works**; a fine-grained PAT only when necessary, restricted to this repository; zero additional cost, and no paid service without explicit PO approval.
>
> **Later the same day (D10–D14):** brand FinWise at `finwisejv.netlify.app` (no custom domain); Google OAuth plus a no-registration demo mode, no paid email; Supabase Free with documented [backup and recovery](ops/supabase-backup-recovery.md) and no artificial traffic; an **educational prototype** first, with [draft legal texts](legal/README.md) and broader use deferred; the project-wide guard hook approved.
>
> **Final decisions (D15–D19):** free legal clinics later, no paid legal services; users 18+; United States first with USD default, built for future regions and languages; Supabase `--remote` block approved but deferred to the database phase (agents never get database credentials); **the MVP is a frontend prototype with fictional data**: no auth, no cloud database, no bank links, no paid APIs.

## Top findings (executive summary)

1. **The whole MVP runs at $0.** A static PWA on Netlify Free (`*.netlify.app`) with local computation and storage needs no paid service; Supabase Free adds optional sync; the rule-based assistant replaces paid AI. The free configuration supports roughly **2,000 MAU** ([13](13-cost-analysis.md), [zero-cost policy](zero-cost-policy.md)). ✅ Verified plan limits.
2. **Netlify Free has a hard 300-credit monthly limit; when it is used up, *all* projects on the account are paused.** Each production deploy costs 15 credits, so agent-driven redeploys must be batched. Free has **no auto-recharge**; the only instant way out of a pause is a paid upgrade, which the policy forbids. ✅ Verified (netlify.com/pricing, docs "Credit-based pricing plans").
   - **Supabase Free restricts instead of billing** (pause, read-only or HTTP 402 after a grace period), has **no automatic backups**, pauses after a week of inactivity, and its built-in auth email allows **2 emails per hour**. 🧭 OAuth-first sign-in; local-first app. ✅ Verified (Supabase Billing FAQ, Auth rate limits).
3. **Alpha Vantage's free key is licensed for personal, non-commercial use only.** Showing its data to other users of a public app counts as "commercial use" under its terms. ✅ Verified (alphavantage.co/terms_of_service). 🧭 Stock quotes are deferred/optional and need a different source or a written agreement.
4. **Frankfurter needs no API key** and now (v2) aggregates reference rates from many central banks. 🧭 It is the recommended FX source.
5. **FRED requires an API key, a visible non-endorsement notice and passing the FRED terms on to users**; some series are third-party copyrighted. 🧭 Use only public-domain series (e.g., CPI, Fed funds) and cache them server-side.
6. **CoinGecko's free Demo plan requires attribution** and gives 10,000 calls/month at 100 calls/min. Its pricing page lists commercial-use terms only for paid plans. ❓ Get written confirmation before using it in production.
7. **All financial numbers come from deterministic, unit-tested TypeScript functions.** The AI assistant only explains results that the app already computed. It never computes them itself.
8. **The Agent Console never touches user financial data.** It runs under a separate admin role, keeps a narrowly scoped GitHub token server-side, and every repository change needs human approval, green CI and a protected-branch merge.

## Unresolved decisions (roll-up)

See each document's "Unresolved decisions" section. The most important ones:

- Legal review: whether the GLBA Safeguards Rule / FTC rules apply to FinWise as a non-custodial budgeting tool ([10](10-security-and-compliance.md)).
- Minimum user age (13+ vs 18+) ([10](10-security-and-compliance.md)).
- Which stock-quote source, if any, to use in Phase 2 ([04](04-api-research.md)).
- What happens if demand passes the free capacity (~2,000 MAU or 400 MB of synced data): waitlist, free alternative host, or a policy amendment ([13](13-cost-analysis.md)).
- Zero-cost open item: whether to use a free legal-review option or approve a paid review later ([zero-cost-policy §12](zero-cost-policy.md)). Site name, sign-in, Supabase pause and prototype scope were decided on 2026-12-12 (D10–D13).
- Agent-team decisions: all of §10 decided by 2026-12-12 (I8 deferred to the Agent Console ADR); repository prerequisites P1–P12 are still to do ([expert-roster.md](expert-roster.md) §10 and §2).

## Primary sources consulted

Vibe Coding API Directory (mcp-api.netlify.app) · frankfurter.dev · fred.stlouisfed.org/docs/api · alphavantage.co (documentation, premium, terms of service) · coingecko.com/en/api/pricing · docs.coingecko.com · supabase.com/pricing · supabase.com/docs · netlify.com/pricing · docs.netlify.com (Functions overview, API, configuration, credits) · developer.mozilla.org (PWA guides) · platform.claude.com/docs · code.claude.com/docs · docs.github.com/en/rest · react.dev · tailwindcss.com/docs · owasp.org · w3.org/WAI (WCAG 2.2) · consumerfinance.gov · investor.gov · ftc.gov.
