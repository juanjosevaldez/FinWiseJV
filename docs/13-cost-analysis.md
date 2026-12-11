# 13 — Cost Analysis

All prices are in USD and were ✅ verified on 2026-12-11 on the vendors' official pages unless marked otherwise. Usage figures are **🧭 estimates based on the assumptions stated**. Re-run the model with real metrics after launch.

## 1. Free-tier limits (verified)

| Service | Free tier | What happens at the limit | Next tier |
|---|---|---|---|
| **Netlify Free** | **300 credits/month**, hard limit; unlimited Deploy Previews (0 credits); 1 concurrent build; function logs 24 h | **All projects on the account are paused** ("Site not available") until the next cycle; emails at 50/75/100% | **Personal $9/mo: 1,000 credits** (+500 credits/$5 auto-recharge, opt-in); **Pro $20/mo: 3,000 credits** (tiers up to 20,000) |
| Netlify credit rates | Production deploy **15**; compute **10 per GB-hour**; bandwidth **20 per GB**; web requests **2 per 10,000**; AI inference 180 per $1; forms free | | |
| **Supabase Free** | 50,000 MAU, 500 MB DB, 5 GB egress (+5 GB cached), 1 GB storage, unlimited API requests, 2 active projects | **Paused after 1 week of inactivity**; DB size limits | **Pro from $25/mo** (includes $10 compute credit; 100k MAU, 8 GB disk, 250 GB egress, daily backups 7 days) |
| **Frankfurter** | Free, no key | No published limit (be polite, cache) | Self-host |
| **FRED** | Free with key | Limits at FRED's discretion | — |
| **BLS API** | Free; a key raises limits | | |
| **CoinGecko Demo** | 10,000 calls/month, 100/min, attribution required | Calls rejected beyond the cap | Basic $35/mo ($29/mo yearly) |
| **Alpha Vantage** | 25 requests/day, **personal non-commercial license** | — | From $49.99/mo; commercial use requires agreement |
| **Claude API** | Pay per token (no free tier assumed) | Workspace spend limit stops calls | Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20 per MTok (input/output) |
| **GitHub Free** | Unlimited public/private repos; GitHub Actions free for public repos; a monthly minutes quota for private repos (❓ verify the current quota on github.com/pricing) | Actions blocked or billed beyond the quota | Team plan |

## 2. Usage assumptions (🧭)

| Assumption | Value |
|---|---|
| Sessions per MAU per month | 8 |
| Netlify bandwidth per MAU per month | ~2.7 MB (one app-shell refresh of ~1.5 MB after deploys + ~0.15 MB per session; the service worker caches the shell) |
| Netlify web requests per MAU per month | ~110 (Supabase calls go directly to Supabase, not Netlify) |
| Share of MAU using the AI assistant | 30% |
| AI messages per AI user per month | 15 |
| AI function wall time | ~8 s streaming at 1 GB → 0.0022 GB-h → 0.022 credits/message |
| Tokens per AI message | ~3,000 input, ~400 output |
| Production deploys per month | 8 (batched releases) |
| Share of MAU using cloud sync | 40% |
| DB size per synced user per year | ~0.6 MB (≈1,500 transactions incl. indexes) |
| Market-data functions | Cached; negligible compute (< 5 credits/month at 10k MAU besides web requests) |

## 3. Netlify credits per month

| Item | 100 MAU | 1,000 MAU | 10,000 MAU |
|---|---|---|---|
| Bandwidth (20/GB) | 0.27 GB → 5 | 2.7 GB → 54 | 27 GB → 540 |
| Web requests (2/10k) | 11k → 2 | 110k → 22 | 1.1M → 220 |
| AI function compute | 450 msgs → 10 | 4,500 → 100 | 45,000 → 1,000 |
| Other functions | ~1 | ~5 | ~30 |
| Production deploys (8 × 15) | 120 | 120 | 120 |
| **Total credits** | **~138** | **~301** | **~1,910** |
| **Plan needed** | Free (46%) | **Personal $9** (Free would be at 100% → pause risk) | **Pro $20** (3,000 credits) |

Observations:
- **Production deploys dominate at small scale.** Moving from 8 to 4 deploys/month saves 60 credits.
- **AI streaming wall time is billed as compute**, and becomes the largest item at 10k MAU. Options: shorter answers, a lower daily quota, or serving the AI endpoint elsewhere (e.g., a Supabase Edge Function; ❓ compare its free limits).

## 4. Supabase
- 100 MAU: ~24 MB/yr → **Free**.
- 1,000 MAU: ~240 MB/yr → **Free** works for the first year. 🧭 Upgrade to Pro ($25) before cloud sync is widely promoted, for daily backups and no pausing.
- 10,000 MAU: ~2.4 GB/yr → **Pro $25** (8 GB disk included).

## 5. Claude API

| Item | 100 MAU | 1,000 MAU | 10,000 MAU |
|---|---|---|---|
| Assistant messages | 450 | 4,500 | 45,000 |
| Haiku 5.5 (~$0.0005/msg) | **$0.23** | **$2.25** | **$22.50** |
| Sonnet 5.5 (~$0.010/msg), if used instead | $4.50 | $45 | $450 |
| Agent Console (Opus 5.5, admin) — ~$1.80/job (≈300k input incl. re-sent context, 30k output; less with prompt caching) × 20 jobs | $36 | $36 | $36 |

The Agent Console cost does not scale with users. Its Netlify compute is ~1.7 credits per 10-minute background job (≈34 credits for 20 jobs).

## 6. Total estimated monthly operating cost

| Scenario | Netlify | Supabase | Claude (assistant, Haiku) | Agent Console (optional) | Market data | **Total** |
|---|---|---|---|---|---|---|
| **100 MAU** | $0 | $0 | ~$0.25 | $0–36 | $0 | **≈ $0–37** |
| **1,000 MAU** | $9 | $0–25 | ~$2.25 | $0–36 | $0 | **≈ $11–72** |
| **10,000 MAU** | $20 | $25 | ~$22.50 | $0–36 | $0–35 (CoinGecko Basic if needed) | **≈ $68–139** |

Plus a custom domain (❓ ~$10–20/year, depends on registrar). Excluded: legal review, design assets, paid device testing, error tracking SaaS.

## 7. Spending limits and controls (🧭)

| Control | Setting |
|---|---|
| Claude Console workspace limits | Assistant workspace **$25/month** (raise with usage); Agent workspace **$50/month** |
| App-level AI budget | `AI_MONTHLY_BUDGET_USD` kill-switch: at 80%, warn the admin; at 100%, the assistant falls back to rule-based insights |
| Per-user AI quota | 20 messages/day, 200/month |
| Per-job agent cap | $3 per job; max 2 jobs concurrently; max 10 jobs/day |
| Netlify | Auto-recharge **off** initially; monitor the 50/75/100% emails; release-train deploys |
| Supabase | Enable the Pro plan **spend cap** (❓ verify the current option) to avoid overage |
| Optional data | CoinGecko and stocks off by default; enabling paid data needs owner approval |

## 8. Recommendations
1. **Launch on Free** (Netlify + Supabase) with guest mode as the default. Upgrade Netlify to **Personal ($9)** once the 30-day credit forecast exceeds ~60% of 300, which our model predicts at roughly 500–700 MAU.
2. Use **Haiku 5.5** for the assistant; reserve Sonnet for an explicit "explain in more depth" action, if at all.
3. Batch production deploys (weekly), especially when the Agent Console starts producing PRs.
4. Keep market data on free official sources (Frankfurter, FRED, BLS, Treasury).

## Unresolved decisions
- ❓ Budget owner and the monthly ceiling the project is willing to fund before monetization.
- ❓ Whether to accept a Supabase free-tier pause risk during low-traffic periods.
