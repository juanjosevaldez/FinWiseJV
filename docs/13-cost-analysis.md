# 13 — Cost Analysis (Zero-Cost Edition)

> **Governing policy:** [zero-cost-policy.md](zero-cost-policy.md). Target budget **US$0** for development and infrastructure, and **US$0/month** to operate the MVP. Costs are therefore measured as **free-tier capacity used**, not dollars. Paid plans appear only in the reference appendix (§9), for context; none of them is approved.

All vendor facts were ✅ verified on 2026-12-11 on the vendors' official pages unless marked otherwise. Usage figures are **🧭 estimates based on the assumptions stated**. Re-run the model with real metrics after launch.

## 1. Free-tier limits (verified)

| Service | Free tier | What happens at the limit | Billing risk on the free plan |
|---|---|---|---|
| **Netlify Free** | **300 credits/month, hard limit**; unlimited Deploy Previews (0 credits); 1 concurrent build; function logs 24 h; Blobs available (beta, shared credits) | **All projects on the account pause** ("Site not available") until the next cycle; emails at 50/75/100%. Projects resume immediately only after upgrading. | ✅ **None**: Free has a hard limit and **no auto-recharge** (docs.netlify.com, credit-based plans). The risk is the "upgrade to resume" path, which the policy forbids. |
| Netlify credit rates | Production deploy **15**; compute **10 per GB-hour**; bandwidth **20 per GB**; web requests **2 per 10,000**; AI inference 180 per $1; forms 0 | | |
| **Supabase Free** | 50,000 MAU, 500 MB DB, 5 GB egress (+5 GB cached), 1 GB storage, unlimited API requests, 2 active projects; **no automatic backups** | Notification → grace period → **restrictions** (pause, read-only DB, or HTTP 402 on all API requests) until the quota refills. **Paused after 1 week of inactivity.** | ✅ **None** on Free: over-quota use is restricted, not billed (Supabase Billing FAQ). |
| **Supabase Auth email** (built-in) | **2 emails per hour** per project, all plans | Emails rejected (`over_email_send_rate_limit`) | None; the limit shapes the design (OAuth first). |
| **GitHub Free** | Public repo: standard Actions runners free; secret scanning, push protection, Dependabot, CodeQL available | Private repos: 2,000 minutes/month, then metered (❓ re-verify) | None while the repo stays **public** and no payment method is added. |
| **Frankfurter** | Free, no key | No published limit (be polite, cache) | None |
| **FRED** | Free with key | Limits at FRED's discretion | None |
| **BLS API** | Free; a free key raises limits | Daily caps | None |
| **Treasury Fiscal Data** | Free, no key | — | None |
| **CoinGecko Demo** | 10,000 calls/month, 100/min, attribution | Calls rejected | None on Demo; **off by default** (terms ❓) |
| **Alpha Vantage** | 25 requests/day, personal non-commercial license | — | **Not allowed** (license) |
| **Claude API** | No free tier (prepaid, per token) | — | **Off by default**; no key exists |
| **Claude Code** (development) | PO's existing plan | Work waits for the usage reset | No new cost if no API key and no extra usage is enabled |

Full register with hidden costs and free alternatives for each service: [zero-cost-policy §4](zero-cost-policy.md).

## 2. Usage assumptions (🧭)

| Assumption | Value |
|---|---|
| Sessions per MAU per month | 8 |
| Netlify bandwidth per MAU per month | ~2.7 MB (one app-shell refresh of ~1.5 MB after deploys + ~0.15 MB per session; the service worker caches the shell) |
| Netlify web requests per MAU per month | ~110 (Supabase calls go directly to Supabase, not Netlify) |
| AI assistant | **Off** (rule-based assistant runs in the browser: 0 credits) |
| Agent Console | **Off** |
| Production deploys per month | **4** (weekly release train) + 1 reserved for a security hotfix |
| Share of MAU using cloud sync | 40% |
| DB size per synced user per year | ~0.6 MB (≈1,500 transactions incl. indexes) |
| Market-data functions | Cached in Blobs and on the client; ≤ 5 credits/month at any scale besides web requests |

## 3. Netlify credits per month (zero-cost configuration)

Per-MAU cost: bandwidth 0.054 + requests 0.022 ≈ **0.076 credits/MAU**. Fixed cost: deploys 60 + functions ~5 ≈ **65 credits**.

| Item | 100 MAU | 1,000 MAU | 2,000 MAU | 10,000 MAU |
|---|---|---|---|---|
| Bandwidth (20/GB) | 0.27 GB → 5 | 2.7 GB → 54 | 5.4 GB → 108 | 27 GB → 540 |
| Web requests (2/10k) | 11k → 2 | 110k → 22 | 220k → 44 | 1.1M → 220 |
| Functions (market data, health) | ~2 | ~5 | ~5 | ~5 |
| AI functions | 0 | 0 | 0 | 0 |
| Production deploys (4 × 15) | 60 | 60 | 60 | 60 |
| **Total credits** | **~69 (23%)** | **~141 (47%)** | **~217 (72%)** | **~825 (275%)** |
| **Fits Netlify Free?** | ✅ Yes | ✅ Yes | ✅ Within the 240-credit budget | ❌ No |

**Estimated free capacity:** about **2,300 MAU** within the 80% budget ((240 − 65) ÷ 0.076), and about 3,000 MAU at the hard limit. 🧭 Plan the MVP for **≤ 2,000 MAU**.

What changed versus the earlier model: the AI assistant (100 credits at 1,000 MAU) is gone, and production deploys are halved (−60 credits). The earlier model needed the Personal plan at ~500–700 MAU; the zero-cost configuration stays free to ~2,000 MAU.

Ways to stretch capacity for free (🧭, in order of preference):
1. Keep the app shell small (initial JS ≤ 200 KB, [05 §6](05-pwa-requirements.md)); every deploy forces a shell refresh for every active user.
2. Fewer production deploys (each saves 15 credits **and** a shell re-download per user).
3. Long cache lifetimes for hashed assets; no third-party fonts or scripts.
4. Rate limits on functions; reject bot traffic early.
5. If growth exceeds ~2,000 MAU: a waitlist or a pause on promotion, or moving static hosting to another free host (e.g., GitHub Pages; ❓ verify its current limits and terms). Moving hosts is a **PO decision** (architecture change).

## 4. Supabase capacity (free)

| Item | 100 MAU | 1,000 MAU | 2,000 MAU | Free quota |
|---|---|---|---|---|
| Synced users (40%) | 40 | 400 | 800 | 50,000 MAU |
| DB growth per year | ~24 MB | ~240 MB | ~480 MB | 500 MB (budget 400 MB) |
| Egress per month (🧭 ~1 MB per synced user; ❓ measure) | ~0.04 GB | ~0.4 GB | ~0.8 GB | 5 GB |

- The database quota, not MAU, is the binding limit: about **650 synced user-years** fit in the 400 MB budget. At ~1,650 MAU (40% syncing) the budget is reached after one year. 🧭 Mitigations, all free: store only what sync needs; archive or let users export old years; cap history in cloud sync (e.g., 24 months) while keeping full history locally.
- **Auth email limit (2/hour)** allows at most ~48 email sign-ups or magic links per day. 🧭 Make **GitHub/Google OAuth** the primary sign-in for cloud sync.
- **Inactivity pause (1 week):** likely during early low traffic. Guest mode is the default and doesn't need Supabase; the PO restores a paused project from the dashboard at no cost.
- **No automatic backups on Free:** users can export their data from the app; the PO can make a manual backup with the free Supabase CLI. Backups contain user data: they are stored encrypted by the PO, never in the repository, and never accessed by agents (governance G7).

## 5. Claude API, Agent Console and development agents

| Item | Zero-cost status | Monthly cost |
|---|---|---|
| In-app AI assistant (Claude) | Off by default (`AI_PROVIDER=none`); rule-based assistant instead | **$0** |
| Agent Console live mode (Claude) | Off by default (`AGENT_CONSOLE_MODE=off`) | **$0** |
| Development agents | Claude Code within the PO's existing plan; no API key; no extra usage | **$0 additional** |

For reference only, if the PO ever approved the Claude assistant: about $0.0005 per message on Haiku 5.5 (§9), plus Netlify compute for streaming (~0.022 credits per message), which would compete with hosting for the 300 credits.

## 6. Total monthly operating cost

| Scenario | Netlify | Supabase | AI | Market data | Domain | **Total** |
|---|---|---|---|---|---|---|
| **100 MAU** | $0 (23% of credits) | $0 | $0 | $0 | $0 (`*.netlify.app`) | **$0** |
| **1,000 MAU** | $0 (47%) | $0 | $0 | $0 | $0 | **$0** |
| **2,000 MAU** | $0 (72%) | $0 (DB budget reached in ~1 year at 40% sync) | $0 | $0 | $0 | **$0** |
| **10,000 MAU** | Exceeds Free | Exceeds DB quota | — | — | — | **Not supported at $0** — needs a PO policy decision (§8) |

Development and infrastructure (one-time): **$0** — GitHub Free, open-source tools, Claude Code within the existing plan, own devices for testing.

## 7. Spending protections and usage controls

| Control | Setting |
|---|---|
| Payment methods | None added to Netlify, Supabase or Anthropic for this project; none added to GitHub for Actions |
| Netlify | Stay on Free (hard limit, no auto-recharge); never buy credit packs or upgrade to lift a pause |
| Supabase | Stay on Free; restrictions instead of bills; never upgrade to lift a restriction |
| GitHub | Keep the repository public; no Codespaces, LFS or paid apps |
| Anthropic | No API key for FinWise; no extra usage on the Claude plan |
| Usage thresholds | 50% watch → 75% deploy freeze → 90% security fixes only ([zero-cost-policy §5](zero-cost-policy.md)) |
| Fallbacks | Local-first app; precached shell; cached market data; sync pauses gracefully ([zero-cost-policy §6](zero-cost-policy.md)) |
| Monitoring | Vendor dashboards and emails (PO); monthly usage log; daily `/api/health` check from a scheduled GitHub Actions workflow |

## 8. Recommendations
1. **Launch on Netlify Free + Supabase Free** with guest mode as the default and cloud sync optional.
2. **Weekly release train** (≤ 4 production deploys per month); review work on free Deploy Previews.
3. **OAuth-first** accounts to stay inside the 2-emails-per-hour limit.
4. **Rule-based assistant** for the MVP; keep the Claude adapter interface but no key.
5. **Free official data sources only** (Frankfurter, FRED, BLS, Treasury); crypto off; stocks out of scope.
6. Re-run this model monthly with real numbers; if the forecast passes ~2,000 MAU or 400 MB, Atlas escalates to the PO with free options first.

## 9. Reference appendix: paid options (not approved)

Recorded so that future decisions start from verified facts. **None of these may be activated without a written PO amendment to the zero-cost policy.**

| Option | Price (✅ 2026-12-11) | What it would add |
|---|---|---|
| Netlify Personal | $9/month: 1,000 credits; optional auto-recharge 500 credits for $5 | ~3× capacity; smart secret detection |
| Netlify Pro | $20/month: 3,000 credits (up to 20,000); auto-recharge 1,500 for $10 | Team features, env-var scoping per deploy context |
| Supabase Pro | From $25/month (incl. $10 compute credit): 100k MAU, 8 GB disk, 250 GB egress, daily backups (7 days), spend cap on by default | No inactivity pause; backups |
| CoinGecko Basic | $35/month ($29 billed yearly) | Commercial-use terms for crypto data |
| Alpha Vantage premium | From $49.99/month | Stock data (commercial terms by agreement) |
| Claude API | Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20 per MTok (in/out) | AI assistant ≈ $0.0005/message on Haiku; Agent Console ≈ $1.80/job on Opus |
| Custom domain | ❓ ~$10–20/year, depends on registrar | Branded URL |

## Unresolved decisions
- ❓ What the PO wants to happen if demand passes ~2,000 MAU: waitlist, free alternative host, or a policy amendment.
- ❓ Cloud-sync history cap (e.g., 24 months) to protect the 500 MB database.
- ❓ Whether the Supabase inactivity pause is acceptable, or a terms-compliant keep-alive exists (see [zero-cost-policy §12](zero-cost-policy.md)).
