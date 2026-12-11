# 02 — Market Research

> Scope note: this is desk research from public sources. Figures from surveys are cited to their publisher and should be refreshed with the latest edition before being used in external materials. Competitor pricing changes often: **re-verify on each vendor's site before publishing comparisons.**

## 1. Common consumer financial challenges

The challenges below are documented by public-interest sources and are the problems FinWise's features are designed for.

| Challenge | Evidence / source to consult | FinWise response |
|---|---|---|
| **Low emergency savings.** Many households could not cover a small unexpected expense with cash. | Federal Reserve, *Economic Well-Being of U.S. Households (SHED)* annual report — federalreserve.gov/consumerscommunities/shed.htm. Its "$400 emergency expense" question is the standard reference indicator. | Emergency fund calculator, emergency-coverage component of the health score, savings goals |
| **Credit card debt and high interest costs** | CFPB consumer credit card market reports — consumerfinance.gov/data-research; Federal Reserve G.19 Consumer Credit (FRED series `REVOLSL`) | Credit card payoff calculator, snowball/avalanche comparison |
| **Limited financial literacy** (interest, inflation, risk diversification) | FINRA Investor Education Foundation, *National Financial Capability Study* — finrafoundation.org; CFPB financial well-being research | Education hub, "Why this number?" explanations |
| **Not knowing where money goes / no budget** | CFPB "Your Money, Your Goals" toolkit identifies tracking spending and budgeting as foundational skills — consumerfinance.gov/consumer-tools | Tracker, categories, charts, budgets |
| **Inflation eroding purchasing power** | BLS CPI — bls.gov/cpi; FRED `CPIAUCSL` | Inflation indicator with a plain-language explanation |
| **Fraud and scams** | FTC Consumer Sentinel Network data book — ftc.gov/consumer-sentinel; CFPB and FTC scam guidance | Fraud-prevention lessons |
| **Distrust of sharing bank credentials** | Industry move from screen scraping to token-based access (CFPB Personal Financial Data Rights rule, 12 CFR part 1033) shows credential sharing is a known risk | No credentials ever; manual entry and CSV only |

🧭 Action for the Product Manager agent: pull the latest headline figures from SHED, NFCS and Consumer Sentinel into a one-page "facts sheet" with citations before marketing copy is written. This research does not quote specific percentages, to avoid using stale numbers.

## 2. Competitor landscape

Categories and representative products (public information; feature sets summarized at a high level):

| Product (category) | Model | Strengths | Gaps FinWise can address |
|---|---|---|---|
| **Mint** (aggregator) — *discontinued*; Intuit shut Mint down in early 2024 and directed users to Credit Karma | Was free, ad/offer-supported | Large user base, automatic sync | Left users looking for a simple free alternative; shows the risk of ad/offer-driven models |
| **Credit Karma** (credit + offers) | Free, revenue from financial-product offers | Credit monitoring | Offer-driven; not education-first; requires an account |
| **YNAB — You Need A Budget** (method-based budgeting) | Paid subscription after a trial | Strong methodology, community, education | Cost; learning curve |
| **Monarch Money, Copilot, Rocket Money** (premium aggregators / subscription managers) | Paid subscriptions (some freemium) | Polished UX, bank sync, automation | Cost; bank linking required for full value |
| **EveryDollar** (zero-based budgeting) | Free manual tier; paid tier for bank sync | Simple manual budgeting | Limited analytics and education in the free tier |
| **Goodbudget** (envelope budgeting) | Free limited tier; paid tier | Manual, no bank linking needed; household sharing | Dated UX; limited analytics |
| **Bank apps' built-in insights** | Free to account holders | Automatic data | Only one bank; not neutral; little education |
| **Spreadsheets / templates** | Free | Full control | Error-prone, no guidance, poor on mobile |
| **Open-source / local-first tools** (e.g., Actual Budget, Firefly III) | Free, self-hosted | Privacy | Technical setup; not beginner-friendly |
| **CFPB / Investor.gov calculators** | Free, public | Authoritative | Separate tools; no personal tracking |

## 3. Differentiation strategy (🧭 Proposed)

FinWise competes on **trust + simplicity + learning**, not on automation:

1. **Free core, zero credentials.** No paywall for tracking, budgeting, scoring or calculators.
2. **Try before signing up.** Demo mode with fictional data; guest mode stores data only on the device.
3. **Explainable score.** The 0–100 Financial Health Score shows each component, its formula and how to improve it. Competitors' scores are often opaque or tied to credit bureaus.
4. **Education woven into the numbers.** Every metric links to a short lesson; lessons are based on CFPB and Investor.gov material.
5. **Trilingual from day one.** EN/ES/PT with locale-aware currency and number formatting.
6. **Installable PWA.** No app store needed; works offline for local data.
7. **Optional, consent-based AI.** Explains, never invents numbers; a free rule-based alternative is always available.
8. **Transparent costs and incentives.** No affiliate product pushing; a public statement of how the app is funded.

## 4. Positioning map

```
                 High automation (bank sync)
                           ▲
       Monarch / Copilot   │   Credit Karma
       Rocket Money        │   (offer-driven)
                           │
 Paid ◄────────────────────┼────────────────────► Free
                           │
       YNAB                │   ★ FinWise
       (method, paid)      │   (manual + CSV, education, private)
                           │   Goodbudget / EveryDollar free tier
                           ▼
                 Manual / privacy-first
```

## 5. Market risks

- **Manual entry fatigue.** Mitigated by CSV import, recurring transactions, quick-add, and saved templates.
- **Low willingness to pay.** Addressed by a cost structure that is near zero by design.
- **Trust.** A new brand must earn trust: publish the privacy policy, the methodology (doc 03) and the open security practices.

## Unresolved decisions

- ❓ Whether to open-source the calculation engine to strengthen trust.
- ❓ Whether to target Latin American markets early (affects currency defaults and education content).
- ❓ Competitor feature and price matrix: needs a dated refresh by the Product Manager agent before external use.
