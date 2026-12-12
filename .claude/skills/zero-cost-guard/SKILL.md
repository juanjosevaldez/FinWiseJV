---
name: zero-cost-guard
description: Checks a plan, dependency, service or change against the FinWise zero-cost policy ($0 budget, no billing, free tiers only, free-tier budgets, token economy). Use before adding any dependency, service, API, key or deploy, and when reviewing a PR or a plan for cost.
metadata:
  owner: netlify-engineer
  covers: "cost management (zero-cost policy, free-tier budgets, token economy)"
---

# Zero-cost guard (owner: Launch)

Binding policy: `docs/zero-cost-policy.md` (rules Z1–Z16). When in doubt, the answer is **no** until the PO approves in writing (§9).

## Quick test - answer every question
1. Does this need a purchase, subscription, credit, domain, paid plan, trial, or a payment method on any account? → **Stop. Escalate.**
2. Is the service or API on the approved register (policy §4) with status Allowed? If not → stop; propose a free alternative.
3. Could it create a charge later (usage-based billing, auto-recharge, "upgrade to resume")? → stop.
4. Is every new dependency open source with a permissive license and no paid tier requirement?
5. Does it work with paid flags off (`AI_PROVIDER=none`, `AGENT_CONSOLE_MODE=off`, `MARKET_CRYPTO_ENABLED=false`)?
6. Free-tier impact: Netlify credits (deploys 15 each; bandwidth; requests), Supabase DB size/egress/auth emails, GitHub (repo must stay public). Stays within the 80% budgets?
7. Is there a graceful fallback when the free tier is exhausted (policy §6)?
8. Can it be done in the browser instead of a function (policy Z6)?

## Output format
```
Zero-cost check: PASS | FAIL | NEEDS PO APPROVAL
Cost: $0 (or what would cost money)
Free-tier impact: [credits / DB / emails / CI], within budget yes/no
Fallback: [what happens at the limit]
Free alternatives considered: […]
```

## Token economy (agents)
One owner + mandatory reviewers per task; smallest capable model; effort medium unless a high-stakes review; read only the doc sections needed; no speculative work; let CI do routine checks; stop and ask Atlas when blocked.
