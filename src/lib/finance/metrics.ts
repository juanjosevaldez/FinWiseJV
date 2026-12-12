import type { Cents } from './money';
import type { AppData, Transaction } from '../data/types';
import { category, EXPENSE_CATEGORIES } from '../data/categories';
import { addMonths, monthKey } from '../data/dates';
import type { HealthInputs } from './healthScore';
import { healthScore } from './healthScore';

export interface MonthSummary {
  month: string;
  incomeCents: Cents;
  expensesCents: Cents;
  netCents: Cents; // docs/03 §2.1
  savingsRate: number | null; // docs/03 §2.2; null when income = 0
  byCategory: { categoryId: string; cents: Cents; share: number }[]; // expenses, largest first
}

/** Monthly cash flow, savings rate and category breakdown. docs/03 §2.1–2.2 */
export function monthSummary(txs: Transaction[], month: string): MonthSummary {
  let income = 0;
  let expenses = 0;
  const cat = new Map<string, number>();
  for (const t of txs) {
    if (monthKey(t.date) !== month) continue;
    if (t.type === 'income') income += t.amountCents;
    else {
      expenses += t.amountCents;
      cat.set(t.categoryId, (cat.get(t.categoryId) ?? 0) + t.amountCents);
    }
  }
  const byCategory = [...cat.entries()]
    .map(([categoryId, cents]) => ({ categoryId, cents: cents as Cents, share: expenses > 0 ? cents / expenses : 0 }))
    .sort((a, b) => b.cents - a.cents);
  return {
    month,
    incomeCents: income as Cents,
    expensesCents: expenses as Cents,
    netCents: (income - expenses) as Cents,
    savingsRate: income > 0 ? (income - expenses) / income : null,
    byCategory,
  };
}

export function spentInCategory(txs: Transaction[], month: string, categoryId: string): Cents {
  return txs.reduce((s, t) => (t.type === 'expense' && t.categoryId === categoryId && monthKey(t.date) === month ? s + t.amountCents : s), 0) as Cents;
}

export type BudgetStatus = 'on-track' | 'warning' | 'over';
export interface BudgetLine {
  categoryId: string;
  limitCents: Cents;
  spentCents: Cents;
  remainingCents: Cents;
  utilization: number; // docs/03 §2.5
  status: BudgetStatus;
}
/** Budget performance per category. Thresholds: <80% on track, 80–100% warning, >100% over. docs/03 §2.5 */
export function budgetLines(data: AppData, month: string): BudgetLine[] {
  return EXPENSE_CATEGORIES.filter((c) => (data.budgets[c.id] ?? 0) > 0).map((c) => {
    const limit = data.budgets[c.id]!;
    const spent = spentInCategory(data.transactions, month, c.id);
    const u = limit > 0 ? spent / limit : 0;
    return {
      categoryId: c.id,
      limitCents: limit,
      spentCents: spent,
      remainingCents: (limit - spent) as Cents,
      utilization: u,
      status: u > 1 ? 'over' : u >= 0.8 ? 'warning' : 'on-track',
    };
  });
}

export function budgetTotals(lines: BudgetLine[]): { limitCents: Cents; spentCents: Cents; within: number; count: number } {
  return {
    limitCents: lines.reduce((s, l) => s + l.limitCents, 0) as Cents,
    spentCents: lines.reduce((s, l) => s + l.spentCents, 0) as Cents,
    within: lines.filter((l) => l.spentCents <= l.limitCents).length,
    count: lines.length,
  };
}

/** The 3 complete months before `currentMonth` that contain data (docs/03 §1 "last 3 months"). */
export function completeMonths(txs: Transaction[], currentMonth: string): string[] {
  const has = new Set(txs.map((t) => monthKey(t.date)));
  return [3, 2, 1].map((k) => addMonths(currentMonth, -k)).filter((m) => has.has(m));
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

/** Average monthly essential expenses over complete months (docs/03 §2.4). */
export function essentialMonthly(txs: Transaction[], months: string[]): Cents {
  const set = new Set(months);
  const totals = months.map(() => 0);
  for (const t of txs) {
    if (t.type !== 'expense' || !category(t.categoryId).essential || !set.has(monthKey(t.date))) continue;
    totals[months.indexOf(monthKey(t.date))]! += t.amountCents;
  }
  return avg(totals) as Cents;
}

export interface Overview {
  months: string[];
  avgIncomeCents: Cents;
  avgExpensesCents: Cents;
  avgSavingsRate: number | null;
  essentialCents: Cents;
  debtPaymentsCents: Cents;
  totalDebtCents: Cents;
  dti: number | null;
  emergencyMonths: number | null;
  positiveMonths: number;
  lastMonthBudget: { within: number; count: number };
}

/** Builds 3-month averages and the health-score inputs from the demo data. docs/03 §2–3 */
export function overview(data: AppData, currentMonth: string): Overview {
  const months = completeMonths(data.transactions, currentMonth);
  const sums = months.map((m) => monthSummary(data.transactions, m));
  const avgIncome = avg(sums.map((s) => s.incomeCents)) as Cents;
  const avgExpenses = avg(sums.map((s) => s.expensesCents)) as Cents;
  const essential = essentialMonthly(data.transactions, months);
  const debtPayments = data.debts.reduce((s, d) => s + d.minPaymentCents, 0) as Cents;
  const gross = data.profile.grossMonthlyIncomeCents;
  const last = months.at(-1);
  const bt = last ? budgetTotals(budgetLines(data, last)) : { within: 0, count: 0 };
  return {
    months,
    avgIncomeCents: avgIncome,
    avgExpensesCents: avgExpenses,
    avgSavingsRate: avgIncome > 0 ? (avgIncome - avgExpenses) / avgIncome : null,
    essentialCents: essential,
    debtPaymentsCents: debtPayments,
    totalDebtCents: data.debts.reduce((s, d) => s + d.balanceCents, 0) as Cents,
    dti: gross > 0 ? debtPayments / gross : avgIncome > 0 ? debtPayments / avgIncome : null,
    emergencyMonths: essential > 0 ? data.profile.liquidSavingsCents / essential : null,
    positiveMonths: sums.filter((s) => s.netCents > 0).length,
    lastMonthBudget: { within: bt.within, count: bt.count },
  };
}

export function healthInputs(data: AppData, ov: Overview): HealthInputs {
  return {
    netIncomeCents: ov.avgIncomeCents,
    expensesCents: ov.avgExpensesCents,
    grossIncomeCents: data.profile.grossMonthlyIncomeCents,
    debtPaymentsCents: ov.debtPaymentsCents,
    liquidSavingsCents: data.profile.liquidSavingsCents,
    essentialExpensesCents: ov.essentialCents,
    categoriesWithinLimit: ov.lastMonthBudget.within,
    categoriesWithLimit: ov.lastMonthBudget.count,
    positiveMonths: ov.positiveMonths,
    monthsObserved: ov.months.length,
  };
}

export function computeHealth(data: AppData, currentMonth: string) {
  const ov = overview(data, currentMonth);
  return { overview: ov, health: healthScore(healthInputs(data, ov)) };
}

/** Income/expense series for the trend chart. */
export function trend(txs: Transaction[], currentMonth: string, count = 4): MonthSummary[] {
  return Array.from({ length: count }, (_, i) => monthSummary(txs, addMonths(currentMonth, i - count + 1)));
}
