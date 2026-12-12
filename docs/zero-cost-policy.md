# FinWise Zero-Cost Policy

> **Status:** official project policy. **Effective:** 2026-12-11. **Owner:** product owner (PO).
> **Applies to:** every current and future agent (see [expert-roster.md](expert-roster.md)), every human contributor, and every document in this folder.
> **Precedence:** when another document assumes a paid service, a paid plan or a non-zero budget, **this policy wins**. Only the PO can change it, in writing, through a pull request to this file.

Labels follow the [docs convention](README.md): **✅ Verified** (official source, date given) · **🧭 Proposed** · **❓ Unresolved**. All vendor facts were checked on **2026-12-11**. Vendors change free tiers, so Launch re-verifies them every quarter and before each release.

---

## 1. Objective and targets

FinWise's first version must be designed, developed, tested, deployed and operated **without any additional financial expense**.

| Target | Value |
|---|---|
| Development and infrastructure budget | **US$0** |
| Monthly operating cost of the MVP | **US$0** |
| Paid services enabled by default | **None** |
| Domains, subscriptions, API credits, premium services bought | **None** |

"Additional" means beyond what the PO already has. The PO's **existing Claude Code plan** is the development environment and is not a new cost. Agents must stay within its usage limits and must not buy extra usage (rule Z10).

---

## 2. Mandatory rules (Z1–Z16)

| # | Rule | How it is applied |
|---|---|---|
| **Z1** | **Budget is $0.** Development, infrastructure and monthly operations cost nothing. | Every plan, ADR and PR assumes free tiers only. Cost estimates are expressed in **free-tier capacity used**, not in dollars. |
| **Z2** | **Buy nothing.** No domains, subscriptions, API credits, credit packs, add-ons, premium plans, paid templates, fonts, icons or stock assets. | Agents never propose a purchase as the default option. A paid option may only appear in the "alternatives rejected" part of an ADR. |
| **Z3** | **Never activate billing.** No payment method added for the project, no automatic billing, no paid upgrade, no auto-recharge, no spend-cap removal, no "upgrade to resume" button. | These actions are PO-only and, under this policy, **not taken at all** until the PO amends the policy. Agents have no billing access (no tokens with billing scope). |
| **Z4** | **Free Netlify subdomain.** The app is served from `https://<site-name>.netlify.app`. | No custom domain, no DNS purchase. HTTPS on the subdomain comes with Netlify. 🧭 The PO chooses the site name. |
| **Z5** | **Free data sources first.** Prefer key-less, public-domain, official sources; then free keys with clear terms. | Approved list in §4. Sources with unclear commercial terms stay **off**. Sources whose free tier forbids our use (Alpha Vantage) are **not allowed**. |
| **Z6** | **Compute locally.** Financial calculations, analytics, insights, forecasts, CSV parsing and charts run in the browser. | The finance engine (`src/lib/finance`) and insight engine are pure TypeScript with no network calls. Functions exist only to hide keys, cache public data or sync. |
| **Z7** | **Rule-based assistant is the default.** The free assistant answers with deterministic rules, templates and the finance engine ([08 §2](08-ai-financial-assistant.md)). | It ships in the MVP, works offline, and supports EN/ES/PT. |
| **Z8** | **Claude API and live Agent Console are optional and disabled by default.** | Feature flags default to **off** (§7). No Anthropic API key is created or stored for the app. The code paths, if built, are tested with mocks only. |
| **Z9** | **The app is fully functional without paid AI.** | CI runs the whole test suite with AI flags off. Any feature that breaks when AI is off is a bug. |
| **Z10** | **Development agents run inside the PO's existing Claude Code plan.** | No Anthropic API key in Claude Code (that would bill the API). If the plan offers paid "extra usage" or similar, keep it **off** (🧭 the PO checks the plan settings). When limits are reached, work waits for the reset; it does not move to a paid channel. |
| **Z11** | **Spend tokens sparingly.** | Token-economy rules in §8 are binding for every agent. |
| **Z12** | **Monitor usage and degrade gracefully.** | Usage budgets and thresholds in §5; fallback behavior in §6. |
| **Z13** | **No service that could create charges without explicit PO approval.** | Includes free trials, "free with card on file" services, and services whose free tier silently converts to paid. Approval process in §9. |
| **Z14** | **Open-source, permissive licenses.** | Dependencies must be MIT, Apache-2.0, BSD, ISC, MPL-2.0 or similar. Blueprint checks the license when a dependency is added; Sentinel reviews unusual licenses. No paid or "source-available, commercial use requires license" packages. |
| **Z15** | **No paid third-party SaaS.** | No paid error tracking, analytics, email, device clouds, CMS, feature-flag or monitoring services. Free alternatives in §4.4. |
| **Z16** | **Escalate instead of paying.** | If a task cannot be done for free, the agent stops, reports to Atlas, and Atlas escalates to the PO (L3, [expert-roster §7.6](expert-roster.md)) with at least one free alternative or a scope cut. |

---

## 3. Approved free stack

| Layer | Choice | Cost basis |
|---|---|---|
| Source control, CI, security scanning | **GitHub Free**, public repository; GitHub Actions; secret scanning + push protection; Dependabot; CodeQL | ✅ Standard GitHub-hosted runners are free for public repositories (docs.github.com, "About billing for GitHub Actions"). Secret scanning and push protection are already enabled on this repo. |
| Hosting, CDN, HTTPS, serverless | **Netlify Free**: static hosting on `*.netlify.app`, Functions, Scheduled Functions, Blobs, Deploy Previews | ✅ 300 credits/month with a **hard limit and no auto-recharge on Free** (docs.netlify.com, credit-based plans). |
| Database, auth, sync (optional mode) | **Supabase Free**: Postgres + RLS, Auth (OAuth, email), TOTP MFA | ✅ $0/month (supabase.com/pricing). |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Recharts | Open source (MIT) |
| PWA | `vite-plugin-pwa`, Workbox | Open source (MIT) |
| Local data | Dexie (IndexedDB) | Open source (Apache-2.0) |
| Validation, money math, i18n, CSV | Zod, `decimal.js`, i18next, Papa Parse | Open source (MIT) |
| Icons and fonts | Lucide icons; system font stack (or a self-hosted OFL font) | Open source (ISC / OFL). No paid icon packs or fonts. |
| Testing and quality | Vitest, Testing Library, Playwright (Chromium, Firefox, WebKit), axe-core, Lighthouse CI, ESLint, Prettier, gitleaks | Open source |
| Development agents | Claude Code within the PO's existing plan | Existing plan; no API billing |
| Assistant | **Rule-based Insight Engine + conversational templates** (local) | $0 |

🧭 Licenses above are the ones published by each project. Re-check them when the dependency is installed (Z14).

---

## 4. External service register

Every external service FinWise might use, with its free-tier limits, the hidden costs to watch, free alternatives, and its status under this policy.

**Status values:** **Allowed** · **Allowed with conditions** · **Off by default** (built only behind a disabled flag; activation needs PO approval under §9) · **Not allowed**.

### 4.1 Platform services

| Service | Free tier (✅ verified 2026-12-11 unless marked) | At the limit | Hidden costs to watch | Free alternatives | Status |
|---|---|---|---|---|---|
| **GitHub Free** (repository, Actions, Dependabot, CodeQL, secret scanning) | Public repos: standard runners free. Private repos on Free: 2,000 Actions minutes/month (❓ re-verify on github.com/pricing); default Actions spending limit $0 for accounts without a payment method (❓ re-verify). | Private repo: metered runs are refused once included minutes run out (no payment method). | Making the repo **private** (minutes become metered); larger runners; Codespaces; Git LFS storage/bandwidth; Copilot; GitHub Advanced Security on private repos; Marketplace apps with paid plans. | Keep the repo **public**; run heavy jobs locally; cache dependencies in CI; use Claude Code's own container instead of Codespaces. | **Allowed** (public repo) |
| **Netlify Free** (hosting, Functions, Deploy Previews) | 300 credits/month, **hard limit, no auto-recharge on Free**. Credit rates: production deploy 15; compute 10/GB-hour; bandwidth 20/GB; web requests 2 per 10,000. Deploy Previews 0 credits. Function logs 24 h. | ✅ **All projects on the account pause** ("Site not available") until the next billing cycle; emails at 50/75/100%. Projects resume immediately **only after upgrading** (netlify.com/pricing FAQ). | The **"upgrade" path is the only instant way out of a pause** — this is the main temptation to spend. One-time credit packs are offered on credit-based plans (❓ whether on Free). Each production deploy costs 15 credits, so frequent deploys or deploy loops drain credits. Bots and scrapers consume bandwidth and requests. Large images/fonts increase bandwidth. | Batch production deploys (release train); aggressive caching; small app shell; image optimization at build time; precached PWA shell so installed users keep working during a pause (§6). Free static-only fallbacks: GitHub Pages (❓ verify current limits and terms) — a PO decision. | **Allowed** |
| Netlify **Blobs** | ✅ Available on Free (beta); usage draws from the shared credit pool. | As above (pause). | Storing large objects or many writes. | Cache only small market-data snapshots; set TTLs; client-side cache of last good value. | **Allowed** |
| Netlify **Forms** | ✅ Forms consume 0 credits (pricing table). | — | Spam submissions (no paid spam filter). | Not needed in MVP; use GitHub Issues/Discussions for feedback. | Allowed if needed |
| Netlify **AI Gateway / AI inference / Agent Runners** | Billed in credits (AI inference 180 credits per $1 of model usage). | Pause risk for the whole account. | Uses the same 300-credit pool as hosting: a few AI calls could take the site down. | Rule-based assistant; Claude Code for development. | **Not allowed** |
| Netlify **custom domain / paid add-ons** | — | — | Domain purchase; paid analytics/log drains. | `*.netlify.app` subdomain. | **Not allowed** |
| **Supabase Free** (DB, Auth, API) | $0; 50,000 MAU; 500 MB database; 5 GB egress (+5 GB cached); 1 GB file storage; unlimited API requests; 2 active projects. **No automatic backups** (✅ Supabase KB "free plan backups"). | ✅ Notification, then a grace period, then **restrictions**: pausing projects, read-only database, or **HTTP 402 on all API requests**, until the quota refills next cycle. No overage is billed on Free (Billing FAQ). ✅ Free projects **pause after 1 week of inactivity**. | The "upgrade to lift restrictions immediately" path; Pro's spend cap being turned off; add-ons (PITR, compute, custom domain, IPv4); a second organization on a paid plan. Data loss risk because there are no backups. | Local-first app (guest mode is the default); sync is optional; user-side export; PO-run manual backup with the free Supabase CLI (§6, never by agents — G7). | **Allowed with conditions**: cloud sync is optional and the app must work when Supabase is paused or restricted. |
| Supabase **Auth emails** (built-in provider) | ✅ **2 emails per hour per project**, on every plan (docs: Auth rate limits). Custom SMTP raises it (30/hour by default). | Sign-up, magic-link and reset emails are rejected. | Paid SMTP/email providers. | 🧭 Use **OAuth sign-in (GitHub, Google)** as the primary account method — no email sending. Keep email/password as a secondary method and expect the 2/hour limit. A free-tier SMTP provider would be a **new service** and needs PO approval (§9). | **Allowed with conditions** |
| Supabase **Edge Functions / Storage** | Included in Free quotas. | As above. | Storage egress. | Not needed in MVP (Netlify Functions cover server work; no file uploads). | Not used in MVP |
| **Claude API** (Anthropic) | No free tier; prepaid credits, billed per token ([04 §8](04-api-research.md)). | — | Any API key, any credit purchase. Netlify streaming time also uses credits. | Rule-based assistant (Z7); for development, Claude Code within the existing plan. | **Off by default** |
| **Claude Code** (development agents) | PO's existing plan; usage limits apply. | Work pauses until the limit resets. | Putting an API key in Claude Code (switches billing to the API); buying extra usage; plan upgrades. | Token economy (§8); smaller models for mechanical work; fewer agents per task. | **Allowed** within the existing plan |

### 4.2 Financial and economic data

| Service | Free tier | At the limit | Hidden costs / terms | Free alternatives | Status |
|---|---|---|---|---|---|
| **Frankfurter** (FX rates) — **primary** (D3) | ✅ Free, no API key ([04 §3](04-api-research.md)). | No published limit; be polite and cache. | None; a public service can go away. | Self-host Frankfurter (open source) if needed; ECB reference rates. | **Allowed** (primary FX source) |
| **FRED** (St. Louis Fed) — **primary** (D3) | ✅ Free with an API key; non-endorsement notice and terms pass-through required; some series are third-party copyrighted ([04 §4](04-api-research.md)). | Limits at FRED's discretion. | Copyrighted series; key stored server-side only. | BLS, Treasury Fiscal Data. | **Allowed with conditions**: public-domain series only, cached server-side, notice shown |
| **BLS API** (CPI etc.) | ✅ Free; a free registration key raises limits ([13 §1](13-cost-analysis.md)). | Daily request caps. | None known. | FRED. | **Allowed as fallback** |
| **U.S. Treasury Fiscal Data** | Free, no key ([04](04-api-research.md)). | — | None known. | FRED. | **Allowed as fallback** |
| **CoinGecko Demo** (crypto) | ✅ 10,000 calls/month, 100/min, attribution required. | Calls rejected. | ❓ Whether a free public app may use the Demo plan; paid plans start at $35/month. | Omit crypto from the MVP. | **Off by default** until terms are confirmed in writing |
| **Alpha Vantage** (stocks) | ✅ 25 requests/day; **personal, non-commercial license only**. | — | Using it in a public app likely breaches the license; paid plans from $49.99/month. | No stock quotes in the MVP. | **Not allowed** |
| Bank connections (Plaid etc.) | Paid / regulated | — | Per-connection fees, compliance. | Manual entry and CSV import. | **Not allowed** |

### 4.3 Other items that commonly create costs

| Item | Free approach under this policy | Status |
|---|---|---|
| Domain name | `<site-name>.netlify.app` | Purchase **not allowed** |
| App stores (Apple Developer, Google Play fees) | PWA install from the browser on iOS and Android ([05](05-pwa-requirements.md)); no native wrapper | Store accounts **not allowed** |
| Push notifications | Deferred (Web Push needs a sender; revisit later) | Deferred |
| Transactional email | OAuth sign-in; built-in Supabase email for low volume | Paid email **not allowed** |
| Error tracking | Structured client logs to the console in development; Netlify function logs (24 h); a privacy-safe `/api/health` check. Any free-tier SaaS needs §9 approval. | Paid SaaS **not allowed** |
| Product analytics | None in the MVP; opt-in aggregate counters later if approved ([01 §8](01-business-concept.md)) | Paid/3rd-party trackers **not allowed** |
| Uptime monitoring | Free scheduled GitHub Actions check against `/api/health` (public repo, so no minute cost) | Allowed |
| Device and browser testing | Playwright (Chromium, Firefox, WebKit), DevTools device emulation, the PO's own phones | Paid device clouds **not allowed** |
| Fonts, icons, images | System font stack or self-hosted OFL font; Lucide; own illustrations | Paid assets **not allowed** |
| Legal review of policies and disclaimers | No paid legal review in budget. Use official sources (FTC, CFPB), clear disclaimers, conservative positioning ([10](10-security-and-compliance.md)). ❓ This is a **risk the PO accepts** until a free review (e.g., a law-school clinic or pro bono program) or a budget becomes available. | Paid review **not allowed** under $0; risk recorded |
| Design tools | Text specs, Tailwind tokens, screenshots reviewed by agents; free tiers of design tools only if the PO already uses them | No new paid tools |

### 4.4 Cross-cutting hidden costs (watch list)

1. **"Upgrade to resume" moments.** Netlify pauses and Supabase restrictions both offer an instant paid way out. Under this policy the answer is to wait for the cycle reset and degrade gracefully (§6), not to upgrade.
2. **Adding a payment method** to GitHub, Netlify, Supabase or Anthropic for "verification". Not allowed without §9 approval.
3. **Free trials** that convert to paid plans. Not allowed (Z13).
4. **Deploy loops**: a bot or workflow that triggers production deploys repeatedly (15 credits each).
5. **Preview contexts using production keys** ([06 §3](06-technical-architecture.md)): harmless today because no paid key exists, but keep the guard so a future paid key can't be drained by previews.
6. **Traffic spikes from bots or abuse** consume Netlify bandwidth and requests. Mitigate with caching, small payloads and rate limits on functions.
7. **Repository visibility**: turning the repo private moves Actions to metered minutes.
8. **API keys inside development tools** (e.g., an Anthropic key in Claude Code) switch from plan usage to per-token billing.
9. **Third-party scripts and CDNs** (fonts, analytics) add privacy risk and sometimes paid tiers. Self-host or omit.
10. **Time** is the real cost of a $0 project. Free-tier work-arounds should stay simple; complexity added only to save money must be justified in an ADR.

---

## 5. Free-tier capacity budgets and usage monitoring

### 5.1 Budgets (🧭)

| Resource | Monthly free quota | Planned budget | Notes |
|---|---|---|---|
| Netlify credits | 300 | **≤ 240 (80%)** | Leave 20% headroom for spikes and hotfixes. |
| ↳ Production deploys | — | **≤ 4 per month (60 credits)** + 1 reserved for a security hotfix (15) | Release train; Deploy Previews are free and used for review. |
| ↳ Functions and requests | — | Market-data functions cached; no AI functions | See [13 §3](13-cost-analysis.md). |
| Supabase database | 500 MB | ≤ 400 MB (80%) | Alert well before restrictions. |
| Supabase egress | 5 GB (+5 GB cached) | ≤ 4 GB | Sync deltas only, never full re-downloads. |
| Supabase Auth emails | 2/hour | OAuth first | Show a friendly "try again later" message on the email limit. |
| CoinGecko (if ever enabled) | 10,000 calls | ≤ 5,000 | Server-side cache ≥ 10 min. |
| Claude Code usage | Plan limits | Atlas plans work to fit the limits | §8 token economy. |

### 5.2 Thresholds and actions

| Level | Trigger | Action (owner) |
|---|---|---|
| **Green** | < 50% of any budget mid-cycle | Normal work. |
| **Watch** | ≥ 50% (Netlify email) or forecast > 80% by cycle end | Launch posts a note to Atlas; non-urgent production deploys are postponed to the next cycle. |
| **Amber** | ≥ 75% | **Deploy freeze** except security fixes; Launch checks for abnormal traffic; Atlas informs the PO. |
| **Red** | ≥ 90%, or any restriction/pause | Only security fixes; the app relies on its offline and local fallbacks (§6); the PO is told immediately. **No upgrade, no credit purchase.** |

### 5.3 How usage is monitored (free)

- **Vendor dashboards and emails**: Netlify usage page and its 50/75/100% emails; Supabase usage page and quota emails; GitHub billing overview. The PO reads them (agents have no dashboard access).
- **Monthly usage log** (🧭 `docs/ops/usage-log.md`, created when operations start): the PO or Launch records credits used, deploy count, DB size, egress and auth email failures, with a forecast for next month. No personal data in the log.
- **In-app health**: `/api/health` reports function status and cache freshness (no user data, no secrets). A scheduled GitHub Actions workflow on the public repo checks it daily for free.
- **Client-side signals**: the app records (locally only) when a fallback was used, so a user can see "Market data last updated …" and the PO can reproduce issues.
- ❓ Whether Netlify or Supabase expose usage figures through a free API that a scheduled check could read safely. Until verified, monitoring is manual.

---

## 6. Graceful fallback matrix

| Condition | What the user sees | How it works |
|---|---|---|
| **Netlify paused** (credits exhausted) | Installed/returning users: the app still opens and works with local data. New visitors: "Site not available". | 🧭 The service worker **precaches the app shell** and serves it for navigations ([05](05-pwa-requirements.md)); all core features are local. Verity tests this with the network blocked. |
| **Market-data function failing or rate-limited** | Last known values with "Last updated <date>" and a gentle notice; converter still works with cached rates. | Server cache (Blobs) + client cache (IndexedDB) of the last good response; no retries storm (exponential backoff, one retry). |
| **FRED/BLS/Frankfurter outage** | Same as above; indicators section shows cached data or hides with a notice. | Per-source circuit breaker. |
| **Supabase paused, restricted or returning 402** | "Cloud sync is temporarily unavailable. Your data is safe on this device." All features keep working. | Local-first data layer; sync queue persists changes and retries later; no data is lost locally. |
| **Supabase Auth email limit hit** | "We couldn't send the email right now. Try again in an hour, or sign in with GitHub/Google." | Error code mapped to a friendly message; OAuth offered. |
| **Supabase project storage near 500 MB** | Nothing visible at first; at Red, new sign-ups to cloud sync are paused with a notice; guest mode remains. | Server-side flag set by the PO. |
| **AI disabled** (the default) | The assistant tab shows the rule-based assistant: insights, explanations, "what-if" calculators and lessons. | Z7–Z9. |
| **Claude Code usage limit reached** (development) | — | Atlas parks tasks and resumes after the reset; no switch to paid API. |

---

## 7. Feature flags and defaults (🧭)

| Flag (server env unless noted) | Default | Purpose |
|---|---|---|
| `AI_PROVIDER` | `none` | `none` = rule-based assistant only. Any other value requires §9 approval and a key the PO creates. |
| `AGENT_CONSOLE_MODE` | `off` | `off` = no `/admin` agent features and no Claude calls. |
| `MARKET_CRYPTO_ENABLED` | `false` | CoinGecko stays off until its terms are confirmed. |
| `CLOUD_SYNC_SIGNUPS` | `true` (MVP 1.5) | Lets the PO pause new cloud-sync sign-ups at Red without a deploy (🧭 read from a server config, not a `VITE_` var). |
| `VITE_FEATURE_AI_ASSISTANT` (client, not secret) | `false` | Hides any AI-specific UI; the rule-based assistant is always shown. |

Rules: flags default to the free behavior; a missing variable means "off"; tests run with all paid flags off; no secret ever uses the `VITE_` prefix ([06 §8](06-technical-architecture.md)).

---

## 8. Token economy for development agents (binding)

1. **One owner plus mandatory reviewers** per task. Atlas never convenes the whole team; dormant agents are not invoked ([expert-roster §8](expert-roster.md)).
2. **Smallest capable model**: Sonnet 5.5 for implementation, specs and tests; Haiku 5.5 for mechanical work (fixtures, translation checks, log triage); Opus 5.5 only for Atlas's orchestration (PO decision 2026-12-12, [agent-brains](agent-brains.md)) and finance-math, RLS/security and architecture judgments; Fable 5.2 **not used**.
3. **Effort `medium` by default**; `high` only for the reviews named above.
4. **Targeted context**: read only the doc sections and files a task needs (use search before reading whole files); cite sections instead of pasting them; keep briefs and handoffs short (templates in [expert-roster §7.2](expert-roster.md)).
5. **No speculative work**: no "nice to have" refactors, no unrequested research, no regenerating unchanged files.
6. **Batch work**: group related small changes into one task and one PR; group reviews.
7. **Let CI do routine checks**: lint, tests, type checks, accessibility and secret scans run in GitHub Actions (free), not through agent conversations.
8. **Stop early**: an agent that is blocked or uncertain asks once (to Atlas) instead of exploring alternatives at length.
9. **Reuse outputs**: decisions are written once (ADR or doc) and referenced afterwards.
10. **Report usage**: Atlas's weekly status includes how close the plan's limits came and which tasks used the most.

---

## 9. Approval process for anything that could cost money

1. The agent writes a **cost-change request** (issue) with: what and why; the exact service and plan; the worst-case monthly cost; how billing would be capped; free alternatives tried and why they don't work; how to roll back.
2. Sentinel reviews the security and licensing impact; Launch reviews the capacity impact; Blueprint reviews the architecture impact.
3. **The PO decides in writing.** Approval is specific (one service, one plan, one cap) and time-boxed.
4. If approved, the PO (never an agent) changes the account, creates any key, and updates **this policy** (register status in §4) through a PR.
5. Without step 3, the answer is **no** — and the agent proceeds with the free alternative or a scope cut.

---

## 10. PR compliance checklist (checked by reviewers and CI where possible)

- [ ] No new external service, SDK or host outside §4 "Allowed" entries.
- [ ] No new secret or env var for a paid service; no `VITE_` secrets.
- [ ] Paid-capable features stay behind flags that default to off; tests pass with them off.
- [ ] New dependencies have permissive licenses (Z14) and no paid tier requirement.
- [ ] Network calls have caching, timeouts and a fallback (§6).
- [ ] The change does not increase production deploy frequency beyond the release train.
- [ ] Bundle and asset sizes stay within budget ([05 §6](05-pwa-requirements.md)) to protect bandwidth credits.

🧭 Launch adds a CI check that fails when code references known paid-only endpoints or SDKs (e.g., `@anthropic-ai/sdk` imports outside the disabled adapter) without the flag guard.

---

## 11. Compliance review of existing documents (2026-12-11)

| Document | Finding | Action in this change |
|---|---|---|
| [01 Business concept](01-business-concept.md) | Cost KPI "≤ US$15/month at ≤ 1,000 MAU". | KPI changed to **$0/month**; zero-cost note added. |
| [02 Market research](02-market-research.md) | No cost assumptions for FinWise. | No change. |
| [03 Financial methodology](03-financial-methodology.md) | All formulas are local and deterministic. | Compliant; no change. |
| [04 API research](04-api-research.md) | Claude API described as recommended for optional AI; CoinGecko conditional; Alpha Vantage excluded. | Zero-cost status note added; Claude marked **off by default**. |
| [05 PWA requirements](05-pwa-requirements.md) | PWA install avoids app-store fees. | Compliant; fallback test for Netlify pauses added in this policy (§6). |
| [06 Technical architecture](06-technical-architecture.md) | Open question "move to Personal ($9)?"; error-tracking vendor open. | Resolved: **stay on Free**; error tracking without paid SaaS. |
| [07 Database design](07-database-design.md) | Supabase Free; no paid features required. | Compliant; backups note added in [13](13-cost-analysis.md). |
| [08 AI assistant](08-ai-financial-assistant.md) | Claude-based assistant as main design, rule-based as alternative. | Note added: **rule-based assistant is the default**; Claude optional and disabled. |
| [09 Agent Console](09-agent-console.md) | Requires the Claude API (paid) and Netlify background functions. | Note added: **live console disabled by default**; development runs through Claude Code + GitHub PRs. |
| [10 Security & compliance](10-security-and-compliance.md) | Recommends review by a qualified attorney before public launch (a paid service under normal terms). | Legal-review risk recorded here (§4.3); no other change. |
| [11 UI/UX](11-ui-ux-design.md) | Self-hosted fonts, no paid assets. | Compliant. |
| [12 Testing](12-testing-and-accessibility.md) | Open-source tools; no paid device cloud. | Compliant; add "all tests pass with paid flags off" (Z9) when test plans are written. |
| [13 Cost analysis](13-cost-analysis.md) | Plan upgrades at ~500–700 MAU; Claude and console costs. | **Rewritten** for zero cost; paid scenarios moved to a reference appendix. |
| [14 Roadmap](14-development-roadmap.md) | Phase 3 AI assistant on Claude; Phase 4 Agent Console. | **Rewritten**: Phase 3 = rule-based assistant; Claude and live console are optional, disabled tracks. |
| [15 Business Model Canvas](15-business-model-canvas.md) | Cost structure lists $9–$25 plans, AI and console tokens. | Cost structure updated to $0. |
| [expert-roster.md](expert-roster.md) | Dollar-based model rationale; Anthropic workspaces for agents; "recommend plan upgrades". | Updated: plan-usage framing, cheaper default models, Cortex dormant, new governance principle G16. |
| [security-prerequisites-guide.md](security-prerequisites-guide.md) | Step 7 creates Anthropic workspaces with spend limits. | Note: only if the Claude API is ever approved; not needed under this policy. |

---

## 12. Open decisions

- ✔ Site name: `finwisejv.netlify.app`, subject to availability (D10).
- ✔ Account emails: no SMTP and no paid email service; Google OAuth plus a no-registration demo mode (D11).
- ✔ Supabase inactivity pause: accepted; no keep-alive or artificial traffic (D12).
- ✔ Legal review: prototype first, with draft legal texts and a checklist; broader use deferred (D13); free university resources or legal clinics later, no paid legal services (D15).
- ❓ CoinGecko Demo terms for a free public app (Nexus + Sentinel). Low priority: crypto is not part of the MVP (D3).

## 13. Product owner decisions (2026-12-12)

D1–D9 were recorded first; D10–D19 were added later the same day.

Recorded at the PO's request; they confirm and extend this policy.

| # | Decision | Effect |
|---|---|---|
| D1 | Keep the application **simple, friendly, professional and mobile-first**. | Design priority in `CLAUDE.md`; Sable and Wren own the look and the journeys. |
| D2 | Stay on **Netlify Free, Supabase Free and GitHub Free**. | Confirms §3; no plan changes. |
| D3 | **Frankfurter** (FX) and **FRED** (indicators) are the **primary financial APIs**, subject to verified free-tier limits. | §4.2: both "Primary"; BLS and Treasury Fiscal Data are fallbacks only; CoinGecko stays off. |
| D4 | **No real bank accounts**; manual transactions and CSV imports instead. | Bank connections stay "Not allowed" (§4.2). |
| D5 | **Deterministic calculations and rule-based insights** instead of paid AI APIs. | Confirms Z6–Z9; Claude stays off (`AI_PROVIDER=none`). |
| D6 | **Postpone the live Agent Console until the core application is functional.** | Roadmap track 4B is scheduled no earlier than the end of Phase 3; it still needs explicit PO approval because it uses the paid Claude API. Cortex is dormant. |
| D7 | A **fine-grained personal access token**, only when necessary, **restricted to this repository**. | No token now. When a feature needs one, the PO creates it with minimum permissions and an expiry and stores it only as a Netlify secret. A GitHub App is not planned. |
| D8 | Approved changes may be committed to `main` **if repository permissions and branch protection allow it**. | Under governance G9 the approved route is still a PR merged by the PO; agents never push to `main` (bash guard). |
| D9 | **Zero additional development and operating costs**; no paid service without explicit PO approval. | Confirms Z1–Z3, Z13. |
| D10 | Brand **FinWise**; preferred free address **`finwisejv.netlify.app`**, subject to availability. **No custom domain purchase.** | ✅ 2026-12-12: `https://finwisejv.netlify.app` returns Netlify's "Site not found", so the name appears free; confirm when the PO creates the site. Fallback: another free `*.netlify.app` name chosen by the PO. |
| D11 | **Google OAuth** is the first sign-in method, subject to free-tier verification, plus a **demo mode with no registration**. **No paid email services.** | ✅ Supabase Auth supports Google sign-in (supabase.com docs, 2026-12-12); Supabase Free is $0 ([13](13-cost-analysis.md)). ✅ Google: the 100-user cap and unverified-app warning apply to apps requesting **sensitive or restricted scopes**; brand verification shows the app name and logo (Google Cloud help, 2026-12-12). 🧭 Request only `openid`, `email`, `profile`; never attach a billing account to the Google Cloud project (❓ confirm at setup that none is requested). Email sign-in and SMTP are out of scope. |
| D12 | Stay on **Supabase Free**; accept inactivity pauses and usage limits. **No artificial traffic** to avoid pauses. Document backup, recovery and reactivation. | Procedures in [ops/supabase-backup-recovery.md](ops/supabase-backup-recovery.md). ✅ Free: no automatic backups; pause after 7 days of low activity; resume from the dashboard within 1 year (supabase.com docs, 2026-12-12). Keep-alive is **rejected**. |
| D13 | FinWise starts as an **educational personal finance prototype**. Prepare privacy policy, terms of use, financial disclaimers and a legal review checklist. **Defer broader public use involving real customer financial data** until privacy, security and legal requirements are reviewed. | Drafts in [legal/](legal/README.md). Broader use is gated by section B of the [legal review checklist](legal/legal-review-checklist.md). |
| D14 | The project-wide guard hook is **approved**. Keep all existing security restrictions and the **17 consolidated skills**. | `.claude/hooks/team-guard.sh` registered in `.claude/settings.json` (PR #3); roster I23. |
| D15 | **Legal review:** explore free university resources or legal clinics at a later stage. **No paid legal services.** | Legal review checklist §C; the prototype ships with draft texts and the "Educational prototype" label (D13). |
| D16 | **Minimum user age: 18+.** | Privacy policy and terms drafts; doc 10 (COPPA row). |
| D17 | **Initial region: United States; default currency USD.** Keep the architecture adaptable for international expansion and multilingual support (EN default; ES/PT kept in the i18n design). | Currency and locale come from settings and `Intl`, never hard-coded; amounts carry a currency code. Non-US privacy regimes (GDPR, LGPD) are out of scope until a region is added. |
| D18 | **Supabase `--remote` restriction approved; implementation deferred** to the database development phase. **Agents never receive database credentials.** | Roster I25. Until then the existing guards apply (remote Supabase commands, `--linked`, `--db-url`, `--project-ref` blocked) and agents hold no credentials. |
| D19 | **MVP = frontend prototype with fictional financial data**: no authentication, no cloud database, no banking integrations, no paid APIs. Priority: a beautiful, simple, friendly, professional, mobile-first, free app. Keep manual PR review and the zero-cost policy. **No further security infrastructure** now: nonessential security enhancements wait until production deployment or real user financial data require them. | Roadmap Phase 1 "MVP scope". Google OAuth (D11) and Supabase (D12) move after the MVP. Existing controls stay unchanged. |
