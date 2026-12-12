---
name: insights-analytics
description: FinWise rule-based insights, analytics, categorization, forecasting and the free rule-based assistant, plus safety rules for the optional (disabled) AI adapter. Use when building or reviewing insights, analytics, the assistant screen or assistant evaluations.
user-invocable: false
metadata:
  owner: ai-data-analytics
  covers: "data analytics, categorization and forecasting; Claude API assistant (disabled track); AI evaluation and LLM safety"
---

# Insights, analytics and the assistant (owner: Insight)

Sources: `docs/08-ai-financial-assistant.md` §1–2 (rule-based alternative, the default), `docs/03-financial-methodology.md`, `docs/zero-cost-policy.md` Z7–Z9.

## Rule engine (`src/lib/insights`)
- Pure, deterministic, local. Each rule: `id`, trigger condition, severity, the engine values it uses, and a message key (templates owned by Keynes in `src/lib/insights/templates/`).
- Starting rules (docs/08 §2): category spike (> 130% of 3-month average), budget warning, negative cash flow, emergency-fund gap (< 3 months), high-APR debt (≥ 20%), possible subscription (same merchant ± 5% monthly).
- Show at most 3 insights at a time, most useful first; each links to an action or lesson. Never shame the user.

## Analytics
Month-over-month comparisons, category trends, recurring detection, and a **deterministic** cash-flow projection (explain its assumptions). Categorization by transparent rules (merchant keywords, user overrides learned locally), never by sending data anywhere.

## Rule-based assistant (default, free, offline)
- Intent list in EN/ES/PT (🧭 to be agreed with Keynes and Wren): explain my score, explain a metric, "how long until my goal", "what if I pay more on a debt", compare snowball vs avalanche, find subscriptions, suggest a lesson.
- Every number comes from an engine call; templates fill in values; unknown questions get a friendly fallback with suggested questions and lessons.
- Same safety limits as the AI design: no securities recommendations, no guarantees, no lending decisions, no executing transactions.

## AI adapter (track 3B - disabled)
`AI_PROVIDER=none` by default. If built at all: an interface plus **mocked** tests only; no API key, no live calls, no real user data. Activation requires a PO amendment of the zero-cost policy.

## Tests
- [ ] Every rule: trigger and non-trigger cases with fictional data
- [ ] Insight numbers equal engine outputs exactly
- [ ] Assistant intents answered in all three languages; fallback works offline
- [ ] App fully functional with AI off
