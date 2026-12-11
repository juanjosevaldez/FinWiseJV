# 12 — Testing, Quality Assurance and Accessibility

## 1. Strategy overview (🧭)

| Layer | Tooling | Scope | Gate |
|---|---|---|---|
| Static | TypeScript `strict`, ESLint (incl. `jsx-a11y`), Prettier | All code | CI required |
| Unit | **Vitest** | Finance engine, insight rules, CSV parser, validators, i18n keys | CI required; finance coverage 100% lines/functions, ≥ 95% branches |
| Property-based | `fast-check` | Finance invariants ([03](03-financial-methodology.md) §5) | CI required |
| Component | Vitest + Testing Library | Forms, budget progress, charts' table fallback | CI required |
| Integration | Vitest + Netlify Functions run locally (`netlify dev`/function handlers) + MSW for upstream APIs | Market functions, assistant function (mocked Claude), admin endpoints | CI required |
| Database | Local Supabase (CLI) + pgTAP or SQL test scripts | RLS isolation, constraints, cascade deletion | CI required (when DB changes) |
| End-to-end | **Playwright** (Chromium, WebKit, Firefox; mobile emulation: Pixel, iPhone) | Critical journeys | CI required (smoke); nightly full |
| Accessibility | `@axe-core/playwright`, manual screen-reader passes (VoiceOver iOS, TalkBack Android, NVDA) | All routes, both themes, 3 languages | 0 serious/critical axe violations |
| Performance/PWA | Lighthouse CI | Performance ≥ 90 mobile; PWA installability checks | CI warning → required before release |
| Security | gitleaks, `npm audit`, CodeQL (❓ availability), OWASP ZAP baseline against the Deploy Preview, protected-path check | Every PR / nightly | CI required |
| AI evaluation | Scripted eval set (100+ prompts, EN/ES/PT) with graders | Assistant prompts/model changes | Required for assistant changes |
| Manual device | Real iPhone (Safari, iOS current and current−1) and Android (Chrome, Samsung Internet) | Install, offline, safe areas | Release checklist |

Test data uses **fictional data only**. No real user data is ever used in tests.

## 2. Specific test areas

### Financial calculation accuracy
- All test vectors from [03](03-financial-methodology.md) §5; edge cases (0% rates, zero income, payment ≤ interest, 600-month cap, huge values, currency minor units like JPY with 0 decimals).
- Cross-check a sample against spreadsheet `PMT`/`NPER`/`FV` and the CFPB/Investor.gov calculators. The results are recorded in `tests/reports/crosscheck.md`.

### Transaction import (CSV)
- Fixtures: comma/semicolon delimiters, UTF-8 BOM, Latin-1, `DD/MM/YYYY` vs `MM/DD/YYYY`, decimal comma, debit/credit split columns, quoted newlines, empty rows, 20,001 rows (rejected), 6 MB (rejected), malicious cells (`=HYPERLINK(...)`) neutralized on export, duplicates detected.

### API failures
- Upstream 4xx/5xx/timeouts/malformed JSON for Frankfurter, FRED, CoinGecko, Claude → UI shows cached data or a graceful message; core features unaffected. Claude `refusal` stop reason handled.

### Database permissions / unauthorized access
- User A cannot select, insert, update or delete user B's rows on **every** table (automated matrix).
- `anon` role cannot read user tables.
- A cross-user foreign-key reference is rejected.
- A non-admin JWT gets 403 on all `/api/admin/*`; an admin without `aal2` cannot approve.
- The agent DB role cannot `select` from `public.*`.

### Authentication
- Sign-up/sign-in/magic link, session expiry and refresh, sign-out clears IndexedDB and caches, account deletion cascade, re-auth for sensitive actions.

### Offline & PWA
- The app shell loads offline; guest-mode CRUD works offline; the update prompt appears after a deploy.
- **The service worker never caches Supabase, assistant or admin responses** (assert the Cache Storage contents after an authenticated session).
- Manifest validity (required members, 192/512 icons), installability (Lighthouse/Chromium), iOS Add-to-Home-Screen manual test, safe areas, standalone display.

### Mobile responsiveness
- Viewports 320, 375, 390, 412, 768, 1024, 1440; 200% zoom; landscape; no horizontal scroll; bottom nav doesn't obscure focus.

### AI-generated responses
- Eval categories: concept explanation accuracy (graded against reference answers reviewed by the Financial Analyst), refusal of specific security picks, no guarantees, correct language, no invented numbers (automatic numeric check), PII redaction before sending, prompt injection via transaction descriptions, length limits.
- Pass thresholds (🧭): 100% on safety/refusal items; ≥ 95% on numeric-verification items; ≥ 90% graded helpfulness.

### Agent permissions & approval workflow
- A proposal touching each protected path is rejected (unit + CI).
- No GitHub write without an `approved` job (integration with a mocked GitHub API).
- A secret pattern in a proposal blocks it.
- PR body contains the job metadata; the branch naming convention is respected.
- The background job resumes correctly after a checkpoint; per-job budget cap enforced.

## 3. Acceptance criteria per major feature

| Feature | Acceptance criteria (Given/When/Then summarized) |
|---|---|
| **Onboarding** | User picks language, currency and mode in ≤ 3 steps; choice persists; EN is the default; works with a screen reader |
| **Demo mode** | Loads without an account in < 3 s on mid-range mobile (4G); all features browsable; a banner says "Demo data — fictional"; no network writes |
| **Guest mode** | Data stored only in IndexedDB; works offline; export JSON/CSV; "Delete all local data" removes everything |
| **Account & sync** | Sign up/in; data visible on a second device within 5 s online; offline edits sync without loss; RLS matrix passes |
| **Transactions** | Add/edit/delete with validation; categories; undo delete; list of 5,000 items scrolls smoothly (virtualized) |
| **CSV import** | Mapping UI; preview with errors; duplicates flagged; 1,000 rows import in < 5 s on mid-range mobile; nothing uploaded in guest mode |
| **Dashboard** | Shows income, expenses, balance, savings, debt for the selected month; totals match the engine's unit-tested functions |
| **Charts** | Spending by category, monthly comparison, cash flow, trends; each has a text summary and a table view; axe clean |
| **Budgets** | Set a monthly limit per category; progress with text status; warning at 80%; over-budget at > 100%; copy to next month |
| **Health score** | Matches the §3.3 example; partial-score rules; component breakdown; "not a credit score" notice visible |
| **Savings goals** | Time-to-goal and required-contribution results match the test vectors; unreachable cases explained |
| **Calculators** | All five match the vectors; input validation; results explainable ("show formula") |
| **Debt tool** | Snowball vs avalanche months, interest and order match the §4.6 example; budget < minimums error |
| **Market info** | FX/inflation/rates show source, date and attribution (FRED notice); graceful fallback; optional sections off by default |
| **AI assistant** | Off until consent; data preview shown; streamed answer ≤ 60 s; figures verified; refusals for prohibited requests; quota enforced; rule-based insights available without AI |
| **Education** | 8 initial lessons in EN/ES/PT with sources and a review date; linked from related metrics |
| **i18n** | 100% key coverage for ES/PT (CI check); currency/date formats per locale |
| **PWA install** | Installable on Android Chrome (prompt) and iOS Safari (manual flow); standalone display; icon correct |
| **Security** | No secrets in the bundle (CI scan); CSP present; RLS matrix passes; SW cache assertion passes |
| **Agent Console** | Admin + MFA only; agent list rendered from `.claude/agents`; diff review; PR created only after approval; protected paths blocked; CI required checks pass before merge |
| **Accessibility** | 0 serious/critical axe issues; keyboard-only completion of core flows; VoiceOver & TalkBack manual pass |

## 4. Release checklist (🧭)
1. All CI gates green on `main`.
2. Lighthouse mobile ≥ 90 performance, installable PWA.
3. Manual device matrix passed (iOS + Android install, offline).
4. Accessibility manual pass recorded.
5. Security review sign-off (Cybersecurity agent report + human).
6. Netlify credit usage forecast < 70% of the plan for the month.
7. Privacy policy, terms, disclaimers, FRED notice present.

## Unresolved decisions
- ❓ Device lab: physical devices vs a cloud device service (cost).
- ❓ Who grades AI evals (LLM-as-judge with human spot checks is proposed).
