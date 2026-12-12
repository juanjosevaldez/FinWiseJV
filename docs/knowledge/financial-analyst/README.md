# Keynes — `financial-analyst` knowledge

**Purpose:** keep every number FinWise shows correct and explainable.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. Independent recomputation of doc 03 §5 vectors
✅ 2026-12-12: recomputed in plain Python (floating point, cents rounded with Python `round`, i.e. half-even) from the doc 03 §4 formulas. Not the production engine; a cross-check only.

| Vector (doc 03 §5) | Expected | Recomputed | Result |
|---|---|---|---|
| `loanPayment` 20000, 6%, 60 | 386.66 | 386.66 | ✅ |
| loan total interest (doc 03 §4.2) | ≈ 3,199.36 | 3,199.35 | ✅ within cents — depends on last-payment rounding |
| `loanPayment` 12000, 0%, 12 | 1000.00 | 1000.00 | ✅ |
| `cardPayoffMonths` 5000, 22%, 200 | 34, interest 1749.90 ±0.05 | 34, 1749.90 (closed form 33.75) | ✅ |
| first-month card interest | ≈ 91.67 | 91.67 | ✅ |
| `futureValue` 10000, 7%, m=12, 10y, C=200 | 54713.58 ±0.01 | 54713.58 | ✅ |
| `futureValue` 1000, 0%, 1y, C=100 | 2200.00 | 2200.00 | ✅ |
| `monthsToGoal` 6000/1000/300/4% | 16.07 → 17 | 16.073 | ✅ |
| `debtPlan` snowball | 21 months, 1062.28, order B(4) A(12) Car(21) | identical | ✅ |
| `debtPlan` avalanche | 21 months, 1020.35 ±0.05, order A(9) B(12) Car(21) | 21, 1020.36, identical order | ✅ within tolerance — rounding mode |
| `healthScore` §3.3 | 69 | not recomputed | ❓ |

Takeaway: the one-cent differences come from the rounding mode (half-even vs half-up). ❓ Pin the rounding mode in doc 03 §1 before engine code, so tests are exact.

## 2. Official reference calculators for cross-checks
✅ Pages found 2026-12-12:
- Investor.gov **Compound Interest Calculator** — https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator (initial investment, monthly contribution, years, rate, compounding frequency). Use for `futureValue`.
- Investor.gov **Savings Goal Calculator** — https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator. Use for `monthsToGoal` / required contribution.
- Spreadsheet functions `PMT`, `NPER`, `FV` (doc 03 §5) — free in LibreOffice Calc. Use for loans and cards.
- ❓ CFPB: doc 03 cites CFPB debt-repayment and CARD Act resources; specific CFPB calculator pages not yet verified.

## 3. MVP terms needing plain-language glossary entries (🧭)
Cash flow · savings rate · debt-to-income (DTI) · emergency fund · APR · APY · compound interest · amortization · snowball / avalanche · Financial Health Score ("not a credit score"). Definitions: doc 03 §2–4; wording rules: skill `copy-i18n-education`.

## 4. Open ❓ (doc 03)
Score weights v1 validation; daily-rate card model; whether HYSA/money-market count as liquid.
