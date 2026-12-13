# 03 — Financial Methodology and Calculations

All FinWise numbers come from **deterministic, pure TypeScript functions** in a dedicated package (🧭 Proposed: `src/lib/finance/`), covered by unit tests with the test vectors in this document. The AI assistant **never** computes figures; it only receives and explains outputs of these functions ([08](08-ai-financial-assistant.md)).

> The formulas below are standard time-value-of-money and personal-finance definitions. Sources: CFPB (consumerfinance.gov) for debt-to-income and credit card concepts; Investor.gov compound interest calculator for compounding conventions; the Truth in Lending Act / Regulation Z (12 CFR 1026) for APR terminology. Thresholds used for scoring are **🧭 design choices**, not regulatory standards, and are documented as such.

## 1. Numeric conventions (🧭 Proposed)

| Topic | Rule |
|---|---|
| Money storage | Integer **minor units** (cents) plus an ISO 4217 currency code. Never binary floating point for stored amounts. |
| Rate math | Use a decimal library (e.g., `decimal.js`) for interest and amortization; convert to minor units only for display and schedules. |
| Rounding | Schedules: round interest **per period** to the minor unit (half-up), the way statements show it. Summary ratios: full precision, rounded only for display. |
| Periods | Monthly periods by default. `r = APR / 12` (nominal monthly rate). |
| Currency | Calculations run in a single currency. Multi-currency totals are converted with the Frankfurter reference rate of a stated date, and the UI labels them as approximate. |
| Time | Months are calendar months in the user's time zone; "last 3 months" means the 3 complete months before the current month. |
| Inputs | Validate: amounts ≥ 0 (except signed cash flow), APR 0–100%, terms 1–600 months; reject `NaN`/`Infinity`. |

## 2. Core metrics

### 2.1 Monthly cash flow
```
net_cash_flow = Σ income(month) − Σ expenses(month)
```
Transfers between the user's own accounts and debt-principal movements entered as transfers are excluded from both sides (🧭).

### 2.2 Savings rate
```
savings_rate = (income − expenses) / income        (income > 0)
```
- Income: **net (take-home)** income by default, because that is what users usually record. The UI labels it "share of take-home pay saved". 🧭
- If income = 0 → undefined (shown as "—" and excluded from the score).
- Negative values are allowed: the user is spending more than they earn.

### 2.3 Debt-to-income ratio (DTI)
CFPB definition: *all monthly debt payments divided by gross monthly income*.
```
DTI = Σ minimum (or scheduled) monthly debt payments / gross monthly income
```
- If gross income is not provided, FinWise uses net income and labels the result "DTI (estimated from take-home pay)". This overstates DTI compared with the CFPB definition. 🧭
- Rent is **not** a debt payment in this definition. Mortgage payments are.
- Reference point: CFPB materials note 43% as the maximum DTI historically used for many qualified mortgages. Lower is generally healthier. FinWise uses its own bands (Section 3) and does not imply lender approval.

### 2.4 Emergency fund coverage
```
coverage_months = liquid_savings / essential_monthly_expenses
```
- `liquid_savings`: balances the user marks as emergency or liquid (cash, checking surplus, savings). It excludes retirement and investment accounts. 🧭
- **Prototype v0.2 implementation** (reviewed by the financial analyst, 2026-12-12): `liquid_savings = min(emergency_savings, max(0, current_balance))` (`emergencyCushion` in `src/lib/finance/metrics.ts`).
  - `emergency_savings` is the part of the balance the user marks as kept only for emergencies. It is **part of** the balance and never added to it. The rest of the checking and savings balance (bills, everyday spending) is **not** treated as an emergency fund.
  - When it is not set (`null`), the emergency component is unavailable and the score re-weights (§3.2). An explicit 0 gives 0 points.
  - `current_balance = starting_balance + Σ income − Σ expenses` over transactions dated **after** the starting-balance date. The starting balance already includes that day's and earlier activity, so it is never counted twice (`currentBalance`). The cap covers spending since the emergency amount was entered.
  - Savings-goal amounts are separate tracking numbers. They are never added to the balance or to `liquid_savings`.
- **Planned income (v0.2):** the profile's monthly take-home income is used for a complete month only when **no** income was recorded in it; recorded income always wins and the two are never added (`effectiveIncome`). The score screen says how many months used it.
- `essential_monthly_expenses`: average over the last 3 complete months of categories flagged *essential* (housing, utilities, groceries, transport, insurance, minimum debt payments, healthcare). The user can override it.
- Common guidance targets **3–6 months** of essential expenses (CFPB emergency-savings resources discuss starting small and building up). FinWise uses 6 months as "full score". 🧭

### 2.5 Budget performance
```
category_adherence = categories with spent ≤ limit / categories with a limit
utilization(cat)   = spent(cat) / limit(cat)
```
Thresholds in the UI: < 80% on track, 80–100% warning, > 100% over budget. 🧭

### 2.6 APR ↔ APY
```
APY = (1 + APR / n)^n − 1          (n = compounding periods per year)
```

### 2.7 Real (inflation-adjusted) return
```
real_rate = (1 + nominal_rate) / (1 + inflation_rate) − 1
```

## 3. Financial Health Score (0–100)

> **Not a credit score.** The FinWise Financial Health Score is an educational indicator computed only from data the user entered. It is not a consumer report, is not provided to anyone and is not used for credit decisions. It must never be labelled "credit score". (See FCRA notes in [10](10-security-and-compliance.md).)

### 3.1 Components and weights (🧭 Proposed v1)

| Component | Weight | Input metric | Points formula (clamped to [0, weight]) | Rationale |
|---|---|---|---|---|
| Savings rate | 25 | `SR` (2.2), last 3-month average | `25 × clamp(SR / 0.20, 0, 1)` | Full points at ≥ 20% (the "20" in the common 50/30/20 heuristic) |
| Debt burden | 25 | `DTI` (2.3) | `25` if DTI ≤ 15%; `0` if DTI ≥ 50%; linear between: `25 × (0.50 − DTI) / 0.35` | Low payment burden means more flexibility |
| Emergency coverage | 25 | `coverage_months` (2.4) | `25 × clamp(months / 6, 0, 1)` | 6 months gives full resilience |
| Budget adherence | 15 | `category_adherence` (2.5), last complete month | `15 × adherence` | Rewards following one's own plan |
| Cash-flow stability | 10 | Positive-cash-flow months among the last 3 | `10 × positive_months / 3` | Rewards consistency |

`score = round(Σ points)`, an integer from 0 to 100.

**Bands (🧭):** 0–39 *Needs attention* · 40–59 *Building* · 60–79 *Good* · 80–100 *Strong*. Bands use text labels **and** icons, not color alone ([11](11-ui-ux-design.md)).

### 3.2 Missing data and edge cases

| Case | Handling |
|---|---|
| No debts | DTI = 0, so the component gets full points. |
| Income = 0 or not entered | Savings rate and DTI are not computable and are excluded. |
| No budgets set | Budget adherence is excluded. |
| Less than 1 complete month of data | No score; show "Add a month of data to see your score". |
| Excluded components | Weights are **re-normalized** across the remaining ones: `score = 100 × Σ points / Σ available weights`. At least **3 of 5** components are required, otherwise no score. The UI shows "Partial score (3 of 5 indicators)". |
| Negative savings rate | 0 points for that component (clamped). |
| DTI > 100% | 0 points; the UI suggests the debt tool and CFPB resources. |
| Extreme or implausible inputs (e.g., expenses 100× income) | Score is still computed; a data-quality notice is shown. |
| Mixed currencies | Converted to the primary currency at the latest stored reference rate; marked approximate. |

### 3.3 Worked example

Inputs: net income $4,000/month; expenses $3,400/month (3-month average); gross income $5,000; debt payments $1,000/month; liquid savings $6,000; essential expenses $2,400/month; 7 of 9 budget categories within limit; positive cash flow in 2 of the last 3 months.

| Component | Metric | Points |
|---|---|---|
| Savings rate | 600 / 4,000 = 15% | 25 × 0.15/0.20 = **18.75** |
| Debt burden | 1,000 / 5,000 = 20% | 25 × (0.50 − 0.20)/0.35 = **21.43** |
| Emergency coverage | 6,000 / 2,400 = 2.5 months | 25 × 2.5/6 = **10.42** |
| Budget adherence | 7/9 = 77.8% | 15 × 0.778 = **11.67** |
| Cash-flow stability | 2/3 | **6.67** |
| **Total** | | **68.94 → 69 (Good)** |

Explanation shown to the user: *"Your biggest opportunity is your emergency fund: 2.5 of 6 months. Saving $300 a month would reach 6 months in about 28 months."* That sentence comes from a rule template ([08](08-ai-financial-assistant.md) §6), not from AI.

### 3.4 Limitations
- It is based only on user-entered data; its accuracy depends on how complete that data is.
- The thresholds are general heuristics, not individualized advice. For example, a retiree's savings rate or a student's DTI may need a different interpretation.
- It does not consider assets, insurance coverage, retirement readiness or credit history (possible v2 components).
- The weights are a value judgment. Changes are versioned (`score_version`), and historical scores keep the version they were computed with.

## 4. Calculators

### 4.1 Compound interest / investment growth
Future value with periodic compounding and contributions at the end of each period (Investor.gov calculator convention):
```
FV = PV·(1 + i)^N + C · [((1 + i)^N − 1) / i]        i = annual_rate / m, N = m · years
FV = PV + C·N                                         when i = 0
```
For contributions at the start of each period (annuity due), multiply the contribution term by `(1 + i)`.

**Example:** PV $10,000; 7%/yr compounded monthly; $200/month; 10 years → **FV ≈ $54,713.58** (total contributed $34,000).

"In today's dollars" deflates the nominal result: `FV_real = FV / (1 + inflation)^years` (2.7), so it stays correct when inflation exceeds the return (🧭 MVP choice; growing at the real rate would instead assume contributions rise with inflation).

The investment growth screen shows **three scenarios** (e.g., 4% / 6% / 8%, user-editable), an inflation-adjusted line (2.7) and a disclaimer that returns are not guaranteed (Investor.gov language). It never suggests specific securities.

### 4.2 Loan payment (fully amortizing, fixed rate)
```
M = L · r / (1 − (1 + r)^−n)        r = APR/12;  M = L / n when r = 0
interest_k  = round(balance_{k−1} · r)
principal_k = M − interest_k         (last payment adjusted to clear the balance)
```
**Example:** $20,000; 6% APR; 60 months → **M = $386.66**, total interest ≈ **$3,199.36** (60 × the unrounded payment − principal; with interest rounded per period and the last payment adjusted, the schedule totals **$3,199.35**, the value the engine tests assert). Output: payment, total interest, full amortization schedule.

### 4.3 Credit card repayment
Months to pay off balance `B` with fixed payment `P` and monthly rate `r` (closed form):
```
n = −ln(1 − r·B/P) / ln(1 + r)       valid only if P > r·B
```
If `P ≤ r·B`, the balance never decreases. The UI warns: *"This payment does not cover the monthly interest."*
The app also simulates month by month (interest rounded per period) to produce the schedule and the total interest.

**Example:** $5,000 at 22% APR, $200/month → closed form 33.75 months; simulation **34 months**, total interest ≈ **$1,749.90**. First-month interest ≈ $91.67.

Limitation: real issuers usually compute interest with a daily periodic rate on the average daily balance, and minimum payments are formulas specific to each issuer. FinWise uses a monthly approximation and says so. Users can enter their issuer's minimum payment manually. The CFPB explains that statements must show how long minimum-only payments take (CARD Act disclosure).

### 4.4 Savings goal simulator
Months to reach target `FV` from current `PV` with monthly contribution `C` and monthly rate `i`:
```
n = ln((FV·i + C) / (PV·i + C)) / ln(1 + i)        (i > 0)
n = (FV − PV) / C                                   (i = 0, C > 0)
```
Required contribution for a deadline of `n` months:
```
C = (FV − PV·(1+i)^n) · i / ((1+i)^n − 1)
```
**Example:** goal $6,000; have $1,000; $300/month; 4% nominal annual rate treated as 4%/12 monthly (an APR-style rate, not APY) → **n ≈ 16.07 → 17 months** (rounded up to whole months).

### 4.5 Emergency fund calculator
```
target = essential_monthly_expenses × target_months (default 3 and 6)
gap    = max(0, target − liquid_savings)
months_to_target = gap / monthly_saving   (or 4.4 with interest)
```

### 4.6 Debt snowball vs avalanche
Shared simulation (monthly):
1. Accrue interest on each balance (`balance × APR/12`, rounded).
2. Pay the minimum on every debt.
3. Apply the remaining budget (`total_budget − Σ minimums`) to the **target** debt. When a debt is paid off, its minimum rolls into the pool (the budget stays constant).
   - **Snowball:** target = smallest balance first (tie-break: higher APR).
   - **Avalanche:** target = highest APR first (tie-break: smaller balance).
4. Stop when all balances are 0 or after 600 months (safety cap; report "not payable with this budget").

Validation: `total_budget ≥ Σ minimums`; warn if any minimum ≤ that debt's monthly interest.

**Example:** budget $600/month. Debts: Card A $2,500 @ 24% (min $75); Card B $1,000 @ 18% (min $30); Car loan $8,000 @ 7% (min $250).

| Strategy | Debt-free in | Total interest | Payoff order (month) |
|---|---|---|---|
| Snowball | 21 months | ≈ $1,062.28 | Card B (4) → Card A (12) → Car (21) |
| Avalanche | 21 months | ≈ $1,020.35 | Card A (9) → Card B (12) → Car (21) |

Explanation template: *"Avalanche saves about $42 in interest. Snowball gives you a first win in month 4. Both are valid; choose the one you'll stick with."* The CFPB discusses both approaches in its debt-repayment resources.

## 5. Test vectors (must be in the unit test suite)

| Function | Input | Expected |
|---|---|---|
| `loanPayment` | 20000, 6%, 60 | 386.66 |
| `loanPayment` | 12000, 0%, 12 | 1000.00 |
| `cardPayoffMonths` | 5000, 22%, 200 | 34 (sim), interest 1749.90 ±0.05 |
| `cardPayoffMonths` | 5000, 22%, 90 | `NEVER` (payment ≤ interest 91.67) |
| `futureValue` | 10000, 7%, m=12, 10y, C=200 | 54713.58 ±0.01 |
| `futureValue` | 1000, 0%, 12, 1y, C=100 | 2200.00 |
| `monthsToGoal` | FV 6000, PV 1000, C 300, 4% | 16.07 (→17) |
| `monthsToGoal` | FV 1000, PV 1000, C 0 | 0 |
| `monthsToGoal` | FV 5000, PV 0, C 0, 0% | `UNREACHABLE` |
| `healthScore` | Example §3.3 | 69 |
| `healthScore` | Only 2 components available | `null` (insufficient) |
| `debtPlan` | Example §4.6 snowball / avalanche | 21 months; 1062.28 / 1020.35 (±0.05) |
| `debtPlan` | budget < Σ minimums | error `BUDGET_BELOW_MINIMUMS` |

Property-based tests (🧭 e.g., `fast-check`): the amortization schedule sums to the principal; balances never go negative; a higher payment never increases the months to payoff; avalanche total interest ≤ snowball total interest for the same inputs.

Independent cross-check: the QA agent compares a sample of outputs against the CFPB and Investor.gov public calculators and a spreadsheet (`PMT`, `NPER`, `FV`) and records the results in the test report.

## Unresolved decisions
- ❓ Score weights v1: validate with user testing and the Financial Analyst agent before launch.
- ❓ Whether to add a daily-rate credit card model as an "advanced" option.
- ❓ Whether the emergency fund counts high-yield savings and money-market funds as liquid by default.
