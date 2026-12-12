# 06 — Technical Architecture

> **Zero-cost policy (2026-12-11):** the architecture runs on Netlify Free (`*.netlify.app` subdomain), Supabase Free and GitHub Free, with computation in the browser. Claude API calls exist only behind flags that default to off ([zero-cost-policy.md](zero-cost-policy.md) §7).

## 1. Stack (🧭 Proposed)

| Layer | Choice | Why |
|---|---|---|
| UI | **React** + **TypeScript** (strict) | Component model, ecosystem; types catch financial-data mistakes |
| Build | **Vite** | Fast dev and build; `vite-plugin-pwa` |
| Styling | **Tailwind CSS** | Utility-first design tokens, dark mode (`dark:` variant), small CSS output |
| Charts | **Recharts** | Declarative React charts; wrap each chart with an accessible table/summary ([11](11-ui-ux-design.md)) |
| Routing | React Router | Code-splitting per route |
| State / data | TanStack Query (server state) + lightweight store (Zustand) | Cache, retries, offline queue |
| Local DB | Dexie (IndexedDB) | Guest mode and offline copy |
| Validation | Zod | Shared schemas for forms, CSV import, function inputs |
| i18n | i18next + react-i18next; `Intl.NumberFormat` / `Intl.DateTimeFormat` | EN (default), ES, PT; locale-aware currency |
| Finance engine | Pure TS module + `decimal.js` | Deterministic, testable ([03](03-financial-methodology.md)) |
| CSV parsing | Papa Parse (in a Web Worker) | Robust parsing; keeps the UI responsive |
| Backend | **Netlify Functions** (TypeScript, modern `Request`/`Response` API) | Protected API calls, AI proxy, admin operations |
| Storage (server) | **Netlify Blobs** (cached market data, job artifacts) + **Supabase Postgres** (user data, agent jobs) | |
| Auth | **Supabase Auth** (email + magic link/OAuth; TOTP MFA required for admins) | |
| Hosting | **Netlify** (static CDN + Functions) | Deploy Previews, rollbacks |
| Source / CI | **GitHub** + GitHub Actions | Tests, security checks, branch protection |
| AI | **Claude API** via `@anthropic-ai/sdk` (server only) | Optional assistant; Agent Console |

## 2. High-level diagram

```mermaid
flowchart LR
  subgraph Device["User device (PWA)"]
    UI[React UI] --> FE[Finance engine\n(pure TS)]
    UI --> IDB[(IndexedDB\nguest/offline)]
    SW[Service worker\nshell + public data only]
  end

  UI -- HTTPS + user JWT --> SB[(Supabase\nAuth + Postgres + RLS)]
  UI -- HTTPS --> NF[Netlify Functions]

  subgraph Netlify
    CDN[CDN static assets]
    NF --> BL[(Netlify Blobs\nmarket cache)]
    SCH[Scheduled fn\n(daily)] --> BL
    BG[Background fn\n(agent jobs ≤15 min)]
  end

  SCH --> FRED[FRED / BLS]
  NF --> FX[Frankfurter]
  NF --> CG[CoinGecko (optional)]
  NF -- consented, minimized --> CL[Claude API]
  BG --> CL
  BG --> GH[GitHub REST API]
  GH -- PR merged to main --> CI[GitHub Actions] --> Netlify
```

## 3. Netlify platform facts (✅ Verified 2026-12-11 on docs.netlify.com)

| Topic | Fact |
|---|---|
| Function defaults | Region `cmh` (US East, Ohio); memory 1024 MB (configurable 1024–4096 MB on eligible plans) |
| **Synchronous execution limit** | **60 seconds** |
| **Scheduled function limit** | **30 seconds** |
| **Background function limit** | **15 minutes**; client gets `202` immediately; return value discarded |
| **Streaming** | Return a `ReadableStream` body; **60 s execution limit, 20 MB response** |
| Payloads | Buffered request/response 6 MB (binary effectively ~4.5 MB due to Base64); background payload 256 KB |
| Rate limiting | Code-based rules via `config.rateLimit` (`windowSize`, `windowLimit`, `action: rate_limit` or `rewrite`) on all plans |
| Custom execution limits / memory / region per function | Pro and Enterprise only |
| Environment variables | Settable per site; values can be marked **secret** (secrets controller, all plans). **Scoping env vars per deploy context (production vs preview) is Pro+ only.** |
| Deploy Previews / branch deploys | Unlimited, **0 credits** |
| Production deploys | **15 credits each** |
| Free plan | **300 credits/month hard limit**; when used up, **all projects on the account pause** until the next cycle |
| Function logs | 24-hour retention on Free |
| Smart secret detection (blocks deploys containing secrets) | Personal plan and up |

Implications (🧭):
- The AI assistant uses **streaming** (≤ 60 s). Keep answers short and `max_tokens` bounded.
- Agent Console jobs run as **background functions** (≤ 15 min per invocation), with persistent job state, chunked steps and polling ([09](09-agent-console.md)).
- Because preview and production share env var values on Free/Personal, **Deploy Previews could call paid APIs with production keys.** Mitigation: functions check `context.deploy.context` (or the `CONTEXT` env) and disable paid calls (Claude, CoinGecko) outside production unless a preview-specific flag is set. Upgrading to Pro unlocks proper scoping.
- Production deploys cost credits. Batch merges (e.g., a weekly release train) rather than deploying every merged PR on the Free plan.

## 4. Application modes

| Mode | Account | Data location | Sync | Who |
|---|---|---|---|---|
| **Demo** | No | In memory, generated from fixed fictional seed data (EN/ES/PT names, USD/EUR/BRL variants) | None; reset on reload | Visitors exploring |
| **Guest (local-only)** | No | IndexedDB on device | None; export/import JSON & CSV | Privacy-first users |
| **Account (cloud)** | Supabase Auth | Supabase Postgres (RLS) + optional local copy | Online-first with an offline write queue | Multi-device users |

Upgrade path: guest → account offers a one-time **"Upload my local data"** migration, which is explicit and previewed (counts of records), and is idempotent via client-generated UUIDs.

🧭 **Evaluation:** a local-only guest mode is strongly recommended. It gives maximum privacy, zero server cost and offline use, at the price of device loss and no sync. Cloud sync is optional and adds convenience but also data-protection obligations ([10](10-security-and-compliance.md)).

Sync design (🧭, Phase 1.5/2): records carry `id` (UUID v7, client-generated), `updated_at` and `deleted_at` (soft delete). Conflicts are resolved last-write-wins per record, with server time authoritative. The offline queue is replayed in order when back online. Keep it simple: no CRDTs.

## 5. Frontend structure (🧭)

```
src/
  app/            routes, layout, bottom nav, providers
  features/
    dashboard/  transactions/  budget/  goals/  assistant/
    tools/ (calculators, debt, market)   education/   settings/
    admin/        ← lazy-loaded, separate chunk, admin-only routes
  lib/
    finance/      pure functions + tests (no React imports)
    data/         repository interface + adapters: demoRepo, localRepo (Dexie), supabaseRepo
    i18n/         en.json, es.json, pt.json
    csv/          parser worker, column mapper, validators
  components/     design-system primitives (Button, Card, Stat, ChartFigure…)
netlify/
  functions/      market-fx.mts, market-indicators-scheduled.mts, assistant.mts,
                  admin-agents.mts, admin-job-start.mts, agent-job-background.mts, account-delete.mts
.claude/agents/   agent definitions ([09](09-agent-console.md))
```
The **repository pattern** means the UI is identical across modes: `DataRepository` with three adapters.

## 6. CSV import (🧭)
1. The user picks a file. It is parsed **on the device** in a Web Worker, and nothing is uploaded unless the user is in account mode.
2. Auto-detect delimiter, encoding (UTF-8; fall back to Latin-1 for older bank exports), date format (MM/DD/YYYY vs DD/MM/YYYY ambiguity → ask the user), decimal separator (`.` vs `,`).
3. Map columns (date, description, amount or debit/credit, category optional); save the mapping as a template per bank.
4. Preview with validation errors; duplicate detection (same date + amount + normalized description).
5. Rule-based auto-categorization (keyword rules, user-editable); no AI needed.
6. Limits: ≤ 5 MB and ≤ 20,000 rows per file. Sanitize text (strip leading `=`, `+`, `-`, `@` when **exporting** CSV to prevent formula injection).

## 7. Market data flow (🧭)
- `market-indicators-scheduled` (daily cron) → FRED/BLS → normalized JSON → Netlify Blobs `market/indicators.json`.
- `market-fx` → Frankfurter (cached 6 h via `Cache-Control`/`Netlify-CDN-Cache-Control`) → client.
- `market-crypto` (optional) → CoinGecko → Blobs cache 10 min.
- All responses carry `source`, `as_of` and attribution text; the client shows a fallback when they are unavailable.

## 8. Environment variables (names only; values never in Git)

| Variable | Used by | Secret |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser | No (public by design; RLS protects data) |
| `SUPABASE_SERVICE_ROLE_KEY` (or secret key) | Functions (account deletion, admin jobs) | **Yes** |
| `FRED_API_KEY`, `COINGECKO_API_KEY` | Functions | **Yes** |
| `ANTHROPIC_API_KEY` | Functions (assistant, agent jobs) | **Yes** |
| `GITHUB_AGENT_TOKEN` | Agent background function only | **Yes** |
| `ADMIN_EMAILS` / admin role in DB | Functions | No (but sensitive) |
| `AI_ASSISTANT_ENABLED`, `AI_MONTHLY_BUDGET_USD` | Functions | No |

Only `VITE_`-prefixed variables are exposed to the client by Vite. **Rule: no secret may ever have the `VITE_` prefix.** A CI check greps the build output for known secret patterns.

## 9. Observability (🧭)
- Function logs (24 h on Free): structured JSON logs without financial values or prompts.
- Error tracking: privacy-respecting, with PII scrubbing; no paid SaaS under the zero-cost policy (structured logs + `/api/health`; any free-tier tool needs PO approval).
- Uptime check on `/api/health`.
- Credit usage alerts (Netlify emails at 50/75/100%).

## Unresolved decisions
- ❓ Sync conflict policy beyond last-write-wins (needed for households in the future).
- ✔ Resolved 2026-12-11 by the zero-cost policy: **stay on Netlify Free**; GitHub secret scanning and push protection cover secret detection.
- ❓ Whether any free-tier error-tracking tool is worth adding (needs PO approval under the zero-cost policy); no third-party analytics in the MVP.
