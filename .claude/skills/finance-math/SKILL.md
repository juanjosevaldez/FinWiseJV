---
name: finance-math
description: FinWise money math rules - integer minor units, decimal.js, rounding, APR/APY, amortization, health score, calculators and required test vectors. Use when writing, reviewing or testing any calculation that produces a number a user sees.
user-invocable: false
metadata:
  owner: financial-analyst
  covers: "financial mathematics; personal finance and consumer credit"
---

# Finance math (owner: Keynes)

Source of truth: `docs/03-financial-methodology.md`. Read only the section you need (§1 conventions, §2 metrics, §3 health score, §4 calculators, §5 test vectors).

## Non-negotiable rules
- Store and compare money as **integer minor units** (cents). Never use binary floats for money.
- Intermediate math with `decimal.js`; round **once**, at display or at a defined boundary, using the rounding rule in §1.
- Rates are decimals internally (0.06 = 6%). State whether a rate is APR (nominal) or APY (effective) in every function name or JSDoc.
- Functions in `src/lib/finance/**` are **pure**: no I/O, no dates from the clock (pass dates in), no network, no global state.
- Every formula cites its §-reference in docs/03 in a short comment.
- Edge cases are explicit: zero/negative income, zero rate, payment ≤ interest (never pays off → return a typed "not payable" result, never loop forever), empty data (return "insufficient data", never a fake score).

## Required test vectors (§5) - must exist and pass
| Case | Expected |
|---|---|
| Loan 20,000 at 6% APR, 60 months | payment **386.66**, interest ≈ 3,199.36 |
| Card 5,000 at 22% APR, 200/month | **34 months**, interest ≈ **1,749.90** |
| FV 10,000 + 200/month, 7%/yr monthly, 10 yrs | ≈ **54,713.58** |
| Goal 6,000, have 1,000, 300/month, 4% APY | n ≈ 16.07 → **17 months** |
| Health score worked example (§3.3) | **69** |
| Debts, budget 600: snowball / avalanche | 21 months, ≈ 1,062.28 / 21 months, ≈ 1,020.35 |

## Health score (§3)
Weights: savings rate 25, DTI 25, emergency fund 25, budget adherence 15, cash flow 10. Missing components re-weight per §3.2; show which inputs were used. It is **not a credit score** - say so wherever it appears.

## Output for users
Plain language, one decimal for percentages, currency formatted with `Intl.NumberFormat` in the user's locale. Default currency **USD** and locale `en-US` (PO decision D17); every amount carries its currency code, never hard-code `$`, so other regions can be added later. Every displayed figure must be traceable to one engine function (no numbers computed in components).

## Review checklist
- [ ] Minor units + decimal.js; single rounding point
- [ ] Pure, documented, cites docs/03
- [ ] Edge cases return typed results
- [ ] Test vectors pass; property tests where useful (e.g., schedule sums to principal)
- [ ] No advice wording ("you should invest in…") - educational framing only
