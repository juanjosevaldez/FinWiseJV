---
name: testing-qa
description: FinWise test strategy - test pyramid, finance test vectors, RLS matrix, offline/PWA, accessibility, mobile, CSV and API-failure tests, release checklist. Use when writing tests, reviewing test coverage or checking a feature against its acceptance criteria.
user-invocable: false
metadata:
  owner: qa-engineer
  covers: "testing strategy and automation"
---

# Testing and QA (owner: Verity)

Sources: `docs/12-testing-and-accessibility.md` (§2 test areas, §3 acceptance criteria, §4 release checklist), `docs/03-financial-methodology.md` §5.

## Tools (all free, open source)
Vitest + Testing Library (unit/component), fast-check where useful (property tests), Playwright (Chromium, Firefox, WebKit; mobile emulation), axe-core, Lighthouse CI, local Supabase for RLS tests.

## Independence
Verity writes tests from the **spec and docs**, not from the implementation. The author of a feature does not sign off its own tests for finance math, RLS or security.

## Must-have suites
- **Finance:** all docs/03 §5 vectors; coverage 100% of formula functions, ≥ 95% branches; edge cases (zero rate, never-payable debt, empty data).
- **Insights/assistant:** rule triggers; numbers equal engine outputs; EN/ES/PT intents; offline.
- **Data modes:** demo, guest and account behave the same through the repository interface; export/import round-trip; delete-all.
- **CSV import:** encodings, separators, decimal commas, dates, duplicates, malicious cells (formula injection), 5,000-row file.
- **RLS matrix:** every table × select/insert/update/delete × owner/other user/anonymous.
- **API failures:** timeout, 429, 5xx, malformed JSON → cached value + "last updated".
- **Offline/PWA:** network blocked; shell from cache; no personal data in Cache Storage.
- **Accessibility:** axe 0 serious/critical; keyboard path for each journey; 200% zoom; reduced motion.
- **Mobile:** 360 px and 390 px viewports; touch targets; safe areas.
- **Zero-cost:** full suite passes with `AI_PROVIDER=none`, `AGENT_CONSOLE_MODE=off`, `MARKET_CRYPTO_ENABLED=false`.

## Test data
Fictional only. Never real names, accounts or transactions. Seed files live in `tests/fixtures/`.

## Report format
```
Result: PASS | FAIL   Scope: …
Failures: [test → expected vs actual → suspected cause]
Gaps: [untested risk]   Blocking: yes/no
```
