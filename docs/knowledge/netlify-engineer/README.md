# Launch — `netlify-engineer` knowledge

**Purpose:** keep delivery on Netlify Free and GitHub Free at $0.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. Free-tier facts
| Fact | Status |
|---|---|
| Netlify Free: **300 credits/month** | ✅ docs.netlify.com "Credit-based pricing plans", read 2026-12-12 |
| Netlify credit rates: compute 10/GB-hour; web requests 2 per 10,000; AI 180 per $1 | ✅ same page, 2026-12-12 |
| Production deploy 15 credits; bandwidth 20/GB; Deploy Previews 0 credits; hard limit pauses all projects | ✅ doc 13 §1 (verified 2026-12-11); re-check monthly |
| GitHub Actions: **free for standard GitHub-hosted runners in public repositories** | ✅ docs.github.com "Billing and usage" (Actions), read 2026-12-12 |

Budget rules: credits ≤ 80 % (240) per month; ≤ 4 production deploys (+1 hotfix) (doc 14 zero-cost gate). Never upgrade, auto-recharge or buy credit packs.

## 2. MVP implications (D19)
Static site only: no functions, no Blobs, no external API calls → the main credit costs are production deploys and bandwidth/requests. Previews cost 0, so review on Deploy Previews and keep production deploys to the weekly train.

## 3. Phase 0 CI plan (🧭)
On `pull_request` (not `pull_request_target`), `permissions: contents: read`, actions pinned to SHAs:
typecheck → lint → unit tests (Verity) → build + bundle budget → secret scan + `npm audit` (Sentinel) → tests with paid flags off. Required checks added to the `main` ruleset by the PO (P1, P5).

## 4. Usage log
`docs/ops/usage-log.md` (planned, doc 14 Phase 0) — not created yet. Thresholds 50/75/90 %.
