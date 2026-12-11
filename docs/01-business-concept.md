# 01 — Business Concept

> **Zero-cost policy (2026-12-11):** FinWise's first version is built and operated at **US$0** under [zero-cost-policy.md](zero-cost-policy.md). Where this document mentions paid tiers or costs, the policy takes precedence.

## 1. Problem statement

Many people manage money without a clear picture of where it goes, how resilient they are to a shock, or what the trade-offs of a decision are. Existing tools tend to fall into three groups:

- **Bank-linked aggregators.** They need banking credentials or an open-banking connection, which some users don't trust or can't access (students, people with foreign bank accounts, people who are privacy-conscious).
- **Paid budgeting methods.** Powerful, but they cost money and take a lot of learning.
- **Spreadsheets.** Flexible, but error-prone, and they don't teach anything.

FinWise targets the gap: **a free, private, simple and educational** tool that works without connecting a bank account.

## 2. Vision and mission

- **Vision:** Everyone can understand and improve their financial situation without needing financial expertise.
- **Mission:** Turn a user's own numbers into clear, explainable insights and practical next steps, while teaching the concepts behind them.
- **Tagline:** *Your Money, Made Simple.*

## 3. Target audience (🧭 Proposed personas)

| Persona | Profile | Primary needs | Key features |
|---|---|---|---|
| **Sofía, student (19–24)** | Part-time income, irregular expenses, first credit card | Learn the basics, avoid card debt, save for small goals | Education, credit-card payoff calculator, goals, simple budget |
| **Daniel, young professional (25–34)** | First full-time salary, student loans, starting to invest | Pay off debt and start investing at the same time | Debt snowball vs avalanche, compound interest, health score |
| **The Silva family (household)** | Two incomes, children, mortgage | Monthly budget, emergency fund, shared overview | Budget by category, emergency fund calculator, CSV import |
| **Ana, habit builder (any age)** | Wants to understand spending without sharing bank data | Privacy, simplicity, insight | Guest/local mode, rule-based insights, charts |
| **Spanish/Portuguese speakers** | US Hispanic/Lusophone communities, Latin America, Iberia | Content in their language, multi-currency | i18n (EN/ES/PT), Frankfurter FX |

## 4. Value proposition

> **For** people who want to take control of their money **without** sharing bank passwords or paying a subscription, **FinWise is** a free, installable personal finance app **that** turns their own numbers into a transparent health score, clear charts and plain-language explanations. **Unlike** bank-linked aggregators and paid budgeting apps, FinWise is **private by default, educational at its core and works offline**.

Pillars:

1. **Simplicity.** Five-tab navigation, guided onboarding, no jargon (or jargon that is explained).
2. **Privacy.** Local-only guest mode, no bank credentials, explicit consent before any AI use, data export and deletion.
3. **Transparency.** Every score and number shows its formula and inputs ("Why this number?").
4. **Education.** Contextual lessons linked to the user's own situation, based on public-interest sources (CFPB, Investor.gov).
5. **Intelligence without dependency.** A free rule-based insight engine; the AI assistant is optional and only explains verified figures.
6. **Accessibility.** Mobile-first, WCAG 2.2 AA, three languages.

## 5. What FinWise is *not* (scope boundaries)

FinWise **does not**: hold customer funds, move money or execute payments, collect bank usernames or passwords, issue credit or make lending decisions, provide personalized investment advice or recommend specific securities, produce an official credit score, or present itself as a bank, broker, or licensed adviser. See [10-security-and-compliance.md](10-security-and-compliance.md).

## 6. Business model (🧭 Proposed)

**Phase 1–3: free, no mandatory subscription.** Operating costs are kept near zero by design (see [13-cost-analysis.md](13-cost-analysis.md)).

Options for later sustainability, in order of fit with the brand (each one needs a separate decision):

| Option | Fit | Notes / risks |
|---|---|---|
| **Voluntary support** (donations, "supporter" badge) | High | No paywall; low revenue predictability |
| **Optional "Plus" tier** for cost-incurring features (higher AI-assistant quota, multi-device sync history) | Medium-high | The core must stay free; price must cover AI cost |
| **Institutional / educational licensing** (schools, credit unions, non-profits using FinWise for financial-literacy programs) | High | B2B sales effort; white-label requests |
| **Grants** (financial-literacy foundations) | Medium | Time-limited funding |
| Affiliate links to financial products | **Low** | Conflicts with trust and neutrality, and creates regulatory and disclosure obligations. **Not recommended.** |
| Selling or sharing user data | **Rejected** | Contradicts the privacy pillar |

## 7. Minimum Viable Product (Phase 1)

1. Onboarding (language, currency, mode: demo / guest / account).
2. Demo mode with fictional data.
3. Guest mode with local-only storage (IndexedDB) plus JSON/CSV export.
4. Manual transactions (income/expense), categories, CSV import with column mapping.
5. Dashboard: income, expenses, balance, savings, debt; monthly charts.
6. Monthly budgets per category with progress.
7. Savings goals with a time-to-goal simulator.
8. Financial health score (0–100) with explanations.
9. Calculators: compound interest, loan payment, credit card payoff, emergency fund, investment growth.
10. Debt snowball vs avalanche comparison.
11. Education hub (initial 6 topics).
12. EN/ES/PT; installable PWA; dark mode.

Optional cloud sync (Supabase), market data and the AI assistant come in later phases (see [14-development-roadmap.md](14-development-roadmap.md)).

## 8. Success indicators (🧭 Proposed KPIs)

| Area | KPI | Target (first 6 months after launch) | How measured |
|---|---|---|---|
| Activation | % of new visitors who add ≥5 transactions or import a CSV in the first session | ≥ 35% | Privacy-preserving, aggregate event counts (no financial values) |
| Engagement | Monthly active users (MAU) | 1,000 | Aggregate analytics |
| Retention | Users active in week 4 / week 1 | ≥ 25% | Cohort counts |
| Installation | % of returning users who installed the PWA | ≥ 20% | `display-mode: standalone` count |
| Learning | Lessons completed per active user per month | ≥ 1 | Event count |
| Behavior | % of users with a budget who stay within ≥ 80% of categories | ≥ 50% | Computed on-device, reported only as an opt-in aggregate |
| Quality | Calculator test coverage | 100% of formula functions, ≥ 95% branches | CI |
| Accessibility | Automated axe violations (serious/critical) | 0 | CI |
| Performance | Lighthouse performance (mobile) | ≥ 90 | CI |
| Cost | Monthly operating cost of the MVP (zero-cost policy) | **US$0**; free-tier usage ≤ 80% | Vendor dashboards, usage log |
| Trust | Security incidents involving user data | 0 | Incident log |

Analytics must be privacy-preserving: no financial amounts, no third-party ad trackers, and opt-in for anything beyond aggregate counts (🧭 Proposed).

## 9. Future opportunities

- Shared household budgets (multi-user with explicit sharing).
- Bill and subscription reminders (Web Push; iOS supports web push for Home Screen web apps since iOS 16.4 — re-verify during Phase 2).
- Receipt scanning (on-device OCR or AI with consent).
- Open-banking import via a regulated aggregator. This would be an optional, explicit opt-in in a separate phase, with major compliance work (see [10](10-security-and-compliance.md)).
- Classroom mode for teachers.
- More languages and regional content (Latin America, Brazil, Portugal).

## 10. Risks

| Risk | Mitigation |
|---|---|
| Users treat the health score as a credit score | Naming ("Financial Health Score"), a persistent disclaimer, and an explainer page |
| Users act on AI output as advice | Educational framing, refusal rules, verified numbers only, disclaimers ([08](08-ai-financial-assistant.md)) |
| Free-tier exhaustion takes the site offline | Credit monitoring, batched deploys, budget alerts ([13](13-cost-analysis.md)) |
| Data loss in guest mode (local only) | Export reminders, optional sync |
| Regulatory misclassification | Clear scope boundaries, legal review before launch |

## Unresolved decisions

- ❓ Long-term monetization path (Section 6).
- ❓ Target launch geography (US-first vs US + Latin America). This affects the regulatory review and the education content.
- ❓ Analytics tool choice (self-hosted vs privacy-focused SaaS) and its consent model.
