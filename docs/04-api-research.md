# 04 — API and External Service Research

> **Zero-cost policy (2026-12-11):** only free sources are used ([zero-cost-policy.md](zero-cost-policy.md) §4). Frankfurter, FRED (public-domain series), BLS and Treasury Fiscal Data are allowed; CoinGecko is **off by default** until its terms are confirmed; Alpha Vantage is **not allowed**; the Claude API is **off by default** (no key is created). Paid plan prices below are reference only.

Research date: **2026-12-11**. "✅ Verified" means the fact was read on the official page linked in that row on this date. Prices and limits change; the **Backend agent must re-verify before integrating** and record the date in the code comment or config.

## 1. Vibe Coding API Directory (mcp-api.netlify.app)

✅ The directory lists 4,142 APIs and services, including **329 in "Finance & Crypto"** and 78 in "Government & Public Data", with filters for "No key needed", "Free", and "Beginner friendly". Its general guidance, which matches FinWise's architecture, is: *keep keys in `.env` / server functions (Netlify Functions, Supabase Edge Functions), never in front-end code; "No key" APIs are safe to call from the browser.*

Finance-relevant entries reviewed from the directory:

| Directory entry | Directory's free-limit note | Relevance to FinWise |
|---|---|---|
| Alpha Vantage | "Free daily requests" | Optional stocks (see licensing issue below) |
| CoinGecko | "Free Demo plan" | Optional crypto |
| BLS Public Data API | "Free; registering a key raises limits" | **Recommended alternative/complement** for CPI inflation |
| Data.gov (api.data.gov) | "Free with key" | Gateway to many US government APIs |
| Alpaca | Free paper trading and basic market data | ❌ Not appropriate (trading API; out of scope) |
| Claude API (Anthropic) | "Prepaid credits, billed per token" | Optional AI assistant and Agent Console |

## 2. Summary decision matrix

| Need | Recommended | Key? | Cost | Status |
|---|---|---|---|---|
| Exchange rates (latest + historical) | **Frankfurter** | No | Free | 🧭 Phase 2, core |
| Inflation, interest rates | **FRED** (primary), **BLS** (CPI alternative), **U.S. Treasury Fiscal Data** (rates, no key) | FRED: yes; BLS: optional; Treasury: no | Free | 🧭 Phase 2 |
| Stock quotes (optional) | **Deferred.** Alpha Vantage free tier is not licensed for this use | Yes | Free tier non-commercial only | ❓ Phase 2+ |
| Crypto prices (optional) | CoinGecko Demo, with attribution | Yes | Free (10k calls/mo) | ❓ Confirm commercial terms |
| Auth, database, storage | **Supabase** | Publishable key (client) + service key (server only) | Free tier | 🧭 Phase 1 (optional sync) |
| AI assistant, Agent Console | **Claude API** | Yes (server only) | Pay per token | 🧭 Phase 3 / 4 |

## 3. Frankfurter — exchange rates ✅ Recommended

Source: https://frankfurter.dev (read 2026-12-11)

- ✅ Free exchange rate API, **no API key**. Public API at `api.frankfurter.dev`. Open source (github.com/lineofflight/frankfurter) and **self-hostable**.
- ✅ **v2** covers 219 currencies and 39 other assets from 112 central banks and other official sources; history back to 1948. These are **reference rates**, published once or a few times a day per source. Rates are blended across providers by default, and `providers=ecb` scopes to one source. `expand=providers` shows attribution.
- ✅ Endpoints (v2): `/v2/rates` (`base`, `quotes`, `date`, `from`/`to`, `group=week|month`), `/v2/rate/{base}/{quote}`, `/v2/currencies`, `/v2/providers`. CSV (`.csv`) and NDJSON output are available.
- ❓ No explicit rate limit was published on the homepage. Treat it as a shared public service: cache aggressively.
- 🧭 Usage: call it through a Netlify Function with a 6–12 h CDN cache, or directly from the browser (no secret involved). Store the rate date alongside conversions. Label rates as "reference rates, not transaction rates". Using `providers=ecb` keeps provenance simple (ECB euro reference rates).
- Data accuracy: these are official reference rates, not the rates a bank or card network will charge. FinWise must say so.
- Fallback: self-host Frankfurter, or use cached last-known rates.

## 4. FRED (Federal Reserve Bank of St. Louis) — economic indicators ✅ Recommended with conditions

Sources: https://fred.stlouisfed.org/docs/api/fred/ and https://fred.stlouisfed.org/docs/api/terms_of_use.html (read 2026-12-11)

- ✅ **An API key is required.** Requests with invalid keys are blocked.
- ✅ **Required notice:** *"This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis."* It must be placed prominently.
- ✅ If the app is used by other users: **display a link to the FRED API Terms of Use and state in FinWise's terms that users agree to be bound by them**, and publish a privacy policy.
- ✅ **Third-party data:** some series are owned by third parties and copyrighted ("Copyright" appears in their notes). Using them beyond personal use requires the owner's permission. 🧭 Use only series without copyright notes. Candidates: `CPIAUCSL` (CPI, BLS), `FEDFUNDS`, `DGS10`, `MORTGAGE30US` (Freddie Mac PMMS — **check its notes for copyright/usage terms before use**), `UNRATE`. The Backend agent must check each series' notes.
- ✅ Prohibitions include replicating the essential FRED user experience, using "FRED"/"Federal Reserve Bank" in hostnames, using Fed logos, and implying endorsement.
- ✅ FRED may impose or adjust bandwidth and transaction limits at its discretion. (The FRED documentation has historically mentioned a per-minute request limit. ❓ Confirm the current value in the API docs at integration time.)
- 🧭 Usage: server-side only (the key is a secret). Use a **scheduled Netlify Function** (daily) to fetch a small set of series and store them in Netlify Blobs or Supabase. The client reads the cached JSON, so there is one upstream call per series per day regardless of user count.

**Alternatives / complements:**
- **BLS Public Data API** (bls.gov/developers): official CPI source; works without a key at lower limits, and a free registration key raises them.
- **U.S. Treasury Fiscal Data API** (fiscaldata.treasury.gov): no key; average interest rates on Treasury securities and exchange rates used by the Treasury. ❓ Verify the endpoint list at integration time.

## 5. Alpha Vantage — stock market data ⚠️ Not suitable on the free tier

Sources: https://www.alphavantage.co/documentation/, /premium/, /terms_of_service/ (read 2026-12-11)

- ✅ Free tier: **25 API requests per day**. Premium plans start at **$49.99/month (75 requests/min)**, going up to $249.99/month (1,200 req/min); they have no daily limits. Realtime and 15-min-delayed US market data need additional entitlement.
- ✅ **License: personal, non-commercial use** unless agreed otherwise in writing. "Commercial use" includes *"use or provide information accessed through the Alpha Vantage Platform as part of any type of commercial activity that allows individuals or entities other than User to access information directly or indirectly"* and use on behalf of a company.
- ✅ Its Economic Indicators and Commodities APIs use FRED and carry the FRED terms.
- **Conclusion:** displaying Alpha Vantage data to FinWise's public users is likely "commercial use" under these terms, even if FinWise is free. 🧭 **Do not use the free key in production.** Options for an optional stock section:
  1. Omit live quotes; teach investing concepts with historical index examples from licensed public sources (e.g., FRED's S&P 500 series — ❓ check its copyright notes; S&P data is typically licensed).
  2. Get written permission or a paid commercial plan from Alpha Vantage (contact premium@alphavantage.co).
  3. Evaluate other providers' licensing for public display (each must be checked for redistribution rights).
- Never call it from the browser (the key would be exposed).

## 6. CoinGecko — cryptocurrency (optional) ⚠️ Conditional

Source: https://www.coingecko.com/en/api/pricing, https://docs.coingecko.com (read 2026-12-11)

- ✅ **Demo plan:** $0/month, **10,000 call credits/month**, **100 calls/min**, **attribution required** (brand.coingecko.com attribution guide). Data is cached about 1–5 minutes.
- ✅ Paid plans: Basic $35/mo ($29/mo billed yearly) with 100k credits and 300/min; Analyst $129/mo; Lite $499/mo; Pro $999/mo.
- ✅ The pricing page's "commercial use" terms are listed for **paid plans** (Basic and up): show *"Data provided by CoinGecko"* with a link to coingecko.com/en/api. Selling, sublicensing or redistributing API access is **not** permitted.
- ❓ It is not explicit whether a **free public app** may use the Demo plan. 🧭 Read the API terms (coingecko.com/en/api_terms) and/or ask CoinGecko before launch; otherwise budget for Basic.
- 🧭 Usage: server-side proxy with the key in an env var; cache 5–15 min in Netlify Blobs or the CDN. One upstream call serves all users. Show a small, curated list (BTC, ETH, …) with educational risk warnings (Investor.gov crypto alerts). The crypto section is optional and **off by default**.

## 7. Supabase — database, authentication, storage ✅ Recommended

Source: https://supabase.com/pricing (read 2026-12-11), https://supabase.com/docs

- ✅ **Free plan:** $0, unlimited API requests, **50,000 MAU**, **500 MB database**, shared CPU / 500 MB RAM, 5 GB egress + 5 GB cached egress, 1 GB file storage, community support. **Free projects are paused after 1 week of inactivity**; limit of 2 active projects.
- ✅ **Pro:** from $25/month: 100k MAU (then $0.00325/MAU), 8 GB disk per project, 250 GB egress, 100 GB storage, daily backups kept 7 days, and $10/month compute credits (covers one Micro instance).
- ✅ Team plan ($599/mo) adds SOC 2 / ISO 27001 reports, SSO and HIPAA (add-on) — not needed initially.
- Capabilities used (from Supabase docs): Postgres with **Row Level Security**, Auth (email/password, magic link, OAuth, **MFA with TOTP**), JS client `@supabase/supabase-js`, Edge Functions (not needed: we use Netlify Functions), Storage.
- 🧭 Client uses the **publishable (anon) key** plus the user's JWT; RLS enforces isolation. The **service-role / secret key is never shipped to the browser**. It is used only in Netlify Functions, and only where strictly necessary (e.g., account deletion).
- ⚠️ The free-tier pause risk means a low-traffic production project could pause. 🧭 Move to Pro before public launch of cloud sync, or accept guest-mode-only availability during pauses.
- Licensing: Supabase is open source (Apache 2.0 for most components); it can be self-hosted later if needed.

## 8. Claude API (Anthropic) — optional, **off by default** under the zero-cost policy

Sources: platform.claude.com/docs (model and pricing tables, as cached 2026-11 in Anthropic's official API skill; re-verify on the pricing page)

| Model | ID | Input $/MTok | Output $/MTok | Proposed FinWise use |
|---|---|---|---|---|
| Claude Haiku 5.5 | `claude-haiku-5-5` | $0.10 (≤100K-token prompts) | $0.50 | 🧭 Default for the user-facing assistant (cheap, fast) |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2.00 | $10.00 | Optional "deeper explanation" or fallback |
| Claude Opus 5.5 | `claude-opus-5-5` | $4.00 | $20.00 | 🧭 Agent Console (admin-only, low volume) |

- ✅ Single endpoint `POST /v1/messages`. Supports streaming (SSE), tool use (with `strict: true` schema validation), structured outputs (`output_config.format`), prompt caching, and token counting (`/v1/messages/count_tokens`). Thinking on current models is adaptive and controlled with `output_config.effort`.
- ✅ Current models reject assistant-message prefill and forced `tool_choice` (`any`/`tool`) on several models. Use structured outputs or `auto` + strict tools instead.
- ✅ Responses can stop with `stop_reason: "refusal"`, and the code must handle it.
- ✅ Billing: prepaid credits / pay per token. Set **workspace spend limits** in the Claude Console.
- 🧭 Call it only from Netlify Functions with the official TypeScript SDK `@anthropic-ai/sdk`, the key in an env var marked secret, and per-user and global rate and budget limits ([08](08-ai-financial-assistant.md), [13](13-cost-analysis.md)).
- Alternative considered: **Netlify AI Gateway** (included on all plans; billed at 180 credits per US$1 of model usage). 🧭 It is not preferred for the user assistant: on the Free plan's 300 credits it would allow less than $2 of inference per month and would share the credit pool that keeps the site online.

## 9. GitHub REST API (for the Agent Console)

See [09](09-agent-console.md). Uses: contents API (read files), git database API (blobs/trees/commits/refs) or contents API (create/update files on a branch), pulls API (open PRs), checks/statuses (read CI results). Auth: a **fine-grained personal access token restricted to `juanjosevaldez/FinWiseJV`** with minimal permissions, created by the PO **only when a feature needs it** (PO decision D7, 2026-12-12; a GitHub App is not planned).

## 10. Caching and quota strategy (🧭)

| Source | Fetch pattern | Cache | Upstream calls/month (approx.) |
|---|---|---|---|
| Frankfurter | On demand via function + CDN | 6 h | ~120–500 |
| FRED / BLS | Scheduled function, daily | Netlify Blobs, 24 h | ~5 series × 30 = 150 |
| CoinGecko | On demand via function | 10 min (Blobs) | ≤ 4,320 (6/h × 24 × 30) worst case, under 10k |
| Alpha Vantage | Not used in production | — | — |

All market data shows a "last updated" timestamp and source attribution. If a fetch fails, the app shows the last cached value with a "may be outdated" banner, or hides the widget. Core features never depend on these APIs.

## Unresolved decisions
- ❓ Stock-quote source for Phase 2 (licensing).
- ❓ CoinGecko Demo plan acceptability for a free public app.
- ❓ Exact FRED series list after copyright review.
- ❓ Whether to self-host Frankfurter for resilience.
