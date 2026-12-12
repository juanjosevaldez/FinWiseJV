import Decimal from 'decimal.js';
import { type Cents, roundCents } from './money';

export interface DebtInput {
  id: string;
  name: string;
  balanceCents: Cents;
  apr: number; // nominal APR as a decimal
  minPaymentCents: Cents;
}
export type Strategy = 'snowball' | 'avalanche';

export type DebtPlanResult =
  | {
      kind: 'plan';
      strategy: Strategy;
      months: number;
      totalInterestCents: Cents;
      payoff: { id: string; name: string; month: number }[]; // in payoff order
      totalBalanceByMonth: Cents[]; // remaining total balance at the end of each month
    }
  | { kind: 'error'; code: 'BUDGET_BELOW_MINIMUMS'; minimumsCents: Cents }
  | { kind: 'error'; code: 'NOT_PAYABLE' };

const MAX_MONTHS = 600; // docs/03 §4.6 safety cap

function order(strategy: Strategy, debts: { balance: number; apr: number }[], a: number, b: number): number {
  const x = debts[a]!;
  const y = debts[b]!;
  if (strategy === 'snowball') return x.balance - y.balance || y.apr - x.apr; // smallest balance, tie: higher APR
  return y.apr - x.apr || x.balance - y.balance; // highest APR, tie: smaller balance
}

/** Snowball vs avalanche simulation with a constant monthly budget. docs/03 §4.6 */
export function debtPlan(debtsIn: DebtInput[], budgetCents: Cents, strategy: Strategy): DebtPlanResult {
  const minimums = debtsIn.reduce((s, d) => s + d.minPaymentCents, 0);
  if (budgetCents < minimums) return { kind: 'error', code: 'BUDGET_BELOW_MINIMUMS', minimumsCents: minimums as Cents };

  const debts = debtsIn.map((d) => ({ ...d, balance: d.balanceCents as number, rate: new Decimal(d.apr).dividedBy(12) }));
  const payoff: { id: string; name: string; month: number }[] = [];
  const totals: Cents[] = [];
  let totalInterest = 0;
  let month = 0;

  while (debts.some((d) => d.balance > 0)) {
    if (month >= MAX_MONTHS) return { kind: 'error', code: 'NOT_PAYABLE' };
    month++;
    // 1. accrue interest
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const interest = roundCents(d.rate.times(d.balance));
      d.balance += interest;
      totalInterest += interest;
    }
    // 2. pay minimums
    let pool = budgetCents as number;
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.minPaymentCents, d.balance);
      d.balance -= pay;
      pool -= pay;
    }
    // 3. extra to target(s); leftovers cascade to the next target in the same month
    const idx = debts.map((_, i) => i).filter((i) => debts[i]!.balance > 0);
    idx.sort((a, b) => order(strategy, debts, a, b));
    for (const i of idx) {
      if (pool <= 0) break;
      const d = debts[i]!;
      const pay = Math.min(pool, d.balance);
      d.balance -= pay;
      pool -= pay;
    }
    for (const d of debts) {
      if (d.balance <= 0 && !payoff.some((p) => p.id === d.id)) payoff.push({ id: d.id, name: d.name, month });
    }
    totals.push(debts.reduce((s, d) => s + Math.max(0, d.balance), 0) as Cents);
  }
  for (const d of debts) if (!payoff.some((p) => p.id === d.id)) payoff.push({ id: d.id, name: d.name, month: 0 });
  return { kind: 'plan', strategy, months: month, totalInterestCents: totalInterest as Cents, payoff, totalBalanceByMonth: totals };
}
