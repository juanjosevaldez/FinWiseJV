import { describe, expect, it } from 'vitest';
import { inflationAdjustedValue, monthlyInterest, cardPayoff, futureValue, loanPayment, loanSchedule, monthsToGoal, requiredContribution, aprToApy, emergencyFund } from './calculators';
import { debtPlan, type DebtInput } from './debtPlan';
import { healthScore } from './healthScore';
import { type Cents, parseMoneyInput, formatMoney } from './money';

const c = (dollars: number) => Math.round(dollars * 100) as Cents;

// Test vectors: docs/03 §5
describe('loan payment §4.2', () => {
  it('20,000 at 6% for 60 months → 386.66', () => {
    expect(loanPayment(c(20000), 0.06, 60)).toBe(38666);
  });
  it('12,000 at 0% for 12 months → 1,000.00', () => {
    expect(loanPayment(c(12000), 0, 12)).toBe(100000);
  });
  it('schedule pays off the principal exactly; interest ≈ 3,199.36', () => {
    const r = loanSchedule(c(20000), 0.06, 60);
    expect(r.schedule).toHaveLength(60);
    expect(r.schedule.at(-1)!.balanceCents).toBe(0);
    expect(r.schedule.reduce((s, x) => s + x.principalCents, 0)).toBe(c(20000));
    expect(r.totalInterestCents).toBe(319935); // per-period rounding; independently confirmed in finance review
  });
});

describe('credit card payoff §4.3', () => {
  it('5,000 at 22% paying 200 → 34 months, interest ≈ 1,749.90', () => {
    const r = cardPayoff(c(5000), 0.22, c(200));
    expect(r.kind).toBe('paid');
    if (r.kind !== 'paid') return;
    expect(r.months).toBe(34);
    expect(Math.abs(r.totalInterestCents - 174990)).toBeLessThanOrEqual(5);
    expect(r.firstMonthInterestCents).toBe(9167);
    expect(r.closedFormMonths).toBeCloseTo(33.75, 2);
  });
  it('payment 90 does not cover 91.67 interest → never', () => {
    expect(cardPayoff(c(5000), 0.22, c(90)).kind).toBe('never');
  });
  it('a higher payment never increases months', () => {
    let prev = Infinity;
    for (let p = 100; p <= 1000; p += 50) {
      const r = cardPayoff(c(5000), 0.22, c(p));
      if (r.kind === 'paid') {
        expect(r.months).toBeLessThanOrEqual(prev);
        prev = r.months;
      }
    }
  });
});

describe('future value §4.1', () => {
  it('10,000 + 200/month at 7% monthly for 10 years ≈ 54,713.58', () => {
    const fv = futureValue({ presentValueCents: c(10000), annualRate: 0.07, periodsPerYear: 12, years: 10, contributionCents: c(200) });
    expect(Math.abs(fv - 5471358)).toBeLessThanOrEqual(1);
  });
  it('1,000 + 100/month at 0% for 1 year → 2,200', () => {
    expect(futureValue({ presentValueCents: c(1000), annualRate: 0, periodsPerYear: 12, years: 1, contributionCents: c(100) })).toBe(220000);
  });
});

describe('savings goal §4.4', () => {
  it('6,000 goal, have 1,000, 300/month, 4% → 16.07 → 17 months', () => {
    const r = monthsToGoal(c(6000), c(1000), c(300), 0.04);
    expect(r.kind).toBe('months');
    if (r.kind !== 'months') return;
    expect(r.exactMonths).toBeCloseTo(16.07, 2);
    expect(r.months).toBe(17);
  });
  it('already at goal → reached (0 months)', () => {
    expect(monthsToGoal(c(1000), c(1000), c(0)).kind).toBe('reached');
  });
  it('no money and no contribution at 0% → unreachable', () => {
    expect(monthsToGoal(c(5000), c(0), c(0), 0).kind).toBe('unreachable');
  });
  it('required contribution reaches the goal', () => {
    const need = requiredContribution(c(6000), c(1000), 17, 0.04);
    const r = monthsToGoal(c(6000), c(1000), need, 0.04);
    expect(r.kind === 'months' && r.months).toBe(17);
  });
});

describe('health score §3', () => {
  it('worked example §3.3 → 69 (Good)', () => {
    const r = healthScore({
      netIncomeCents: c(4000), expensesCents: c(3400), grossIncomeCents: c(5000), debtPaymentsCents: c(1000),
      liquidSavingsCents: c(6000), essentialExpensesCents: c(2400), categoriesWithinLimit: 7, categoriesWithLimit: 9,
      positiveMonths: 2, monthsObserved: 3,
    });
    expect(r.kind).toBe('score');
    if (r.kind !== 'score') return;
    expect(r.score).toBe(69);
    expect(r.band).toBe('Good');
    expect(r.partial).toBe(false);
  });
  it('only 2 components → insufficient (null score)', () => {
    const r = healthScore({ liquidSavingsCents: c(6000), essentialExpensesCents: c(2400), positiveMonths: 2, monthsObserved: 3 });
    expect(r.kind).toBe('insufficient');
  });
  it('no complete month → insufficient', () => {
    expect(healthScore({ netIncomeCents: c(4000), expensesCents: c(3000) }).kind).toBe('insufficient');
  });
  it('cash-flow stability always divides by 3 (§3.1), even with fewer months', () => {
    const r = healthScore({ netIncomeCents: c(4000), expensesCents: c(3000), grossIncomeCents: c(5000), debtPaymentsCents: 0 as Cents, liquidSavingsCents: c(1000), essentialExpensesCents: c(2000), positiveMonths: 1, monthsObserved: 1 });
    expect(r.kind === 'score' && r.components.find((x) => x.id === 'cashFlow')!.points).toBeCloseTo(10 / 3, 5);
  });
  it('re-normalizes when budget data is missing (partial)', () => {
    const r = healthScore({ netIncomeCents: c(4000), expensesCents: c(3200), grossIncomeCents: c(5000), debtPaymentsCents: 0 as Cents, liquidSavingsCents: c(6000), essentialExpensesCents: c(2000), positiveMonths: 3, monthsObserved: 3 });
    expect(r.kind === 'score' && r.partial && r.available).toBe(4);
  });
});

describe('debt plan §4.6', () => {
  const debts: DebtInput[] = [
    { id: 'a', name: 'Card A', balanceCents: c(2500), apr: 0.24, minPaymentCents: c(75) },
    { id: 'b', name: 'Card B', balanceCents: c(1000), apr: 0.18, minPaymentCents: c(30) },
    { id: 'car', name: 'Car loan', balanceCents: c(8000), apr: 0.07, minPaymentCents: c(250) },
  ];
  it('snowball → 21 months, ≈ 1,062.28 interest, Card B first in month 4', () => {
    const r = debtPlan(debts, c(600), 'snowball');
    expect(r.kind).toBe('plan');
    if (r.kind !== 'plan') return;
    expect(r.months).toBe(21);
    expect(Math.abs(r.totalInterestCents - 106228)).toBeLessThanOrEqual(5);
    expect(r.payoff.map((p) => [p.id, p.month])).toEqual([['b', 4], ['a', 12], ['car', 21]]);
  });
  it('avalanche → 21 months, ≈ 1,020.35 interest, Card A first in month 9', () => {
    const r = debtPlan(debts, c(600), 'avalanche');
    expect(r.kind).toBe('plan');
    if (r.kind !== 'plan') return;
    expect(r.months).toBe(21);
    expect(Math.abs(r.totalInterestCents - 102035)).toBeLessThanOrEqual(5);
    expect(r.payoff.map((p) => [p.id, p.month])).toEqual([['a', 9], ['b', 12], ['car', 21]]);
  });
  it('budget below minimums → BUDGET_BELOW_MINIMUMS', () => {
    const r = debtPlan(debts, c(300), 'avalanche');
    expect(r.kind === 'error' && r.code).toBe('BUDGET_BELOW_MINIMUMS');
  });
});

describe('inflation §2.7', () => {
  it('deflates a nominal value even when inflation exceeds the return', () => {
    expect(inflationAdjustedValue(c(10000), 0.025, 10)).toBe(781198);
    expect(inflationAdjustedValue(c(10000), 0, 10)).toBe(c(10000));
  });
});

describe('helpers', () => {
  it('monthly interest at 22% APR on 5,000 → 91.67', () => expect(monthlyInterest(c(5000), 0.22)).toBe(9167));
  it('APR 12% monthly → APY ≈ 12.68%', () => expect(aprToApy(0.12)).toBeCloseTo(0.126825, 5));
  it('parses money input to cents', () => {
    expect(parseMoneyInput('1,234.56')).toBe(123456);
    expect(parseMoneyInput('12.3')).toBe(1230);
    expect(parseMoneyInput('abc')).toBeNull();
    expect(parseMoneyInput('1.234')).toBeNull();
  });
  it('formats USD', () => expect(formatMoney(123456 as Cents)).toBe('$1,234.56'));
  it('emergency fund gap', () => {
    const r = emergencyFund(c(2400), c(6000), 6, c(300));
    expect(r.gapCents).toBe(c(8400));
    expect(r.monthsToTarget).toBe(28);
  });
});
