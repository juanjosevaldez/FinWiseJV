import type { AppData, Transaction } from '../data/types';
import { category } from '../data/categories';
import { monthKey, monthLabel } from '../data/dates';
import { budgetLines, completeMonths, effectiveMonthSummary, monthSummary, overview } from '../finance/metrics';
import { debtPlan } from '../finance/debtPlan';
import { formatMoney, formatPercent, type Cents } from '../finance/money';
import { monthlyInterest } from '../finance/calculators';

export type Severity = 'alert' | 'warning' | 'tip' | 'positive';
export interface Insight {
  id: string;
  severity: Severity;
  title: string;
  body: string;
  action?: { label: string; route: string };
}
const RANK: Record<Severity, number> = { alert: 0, warning: 1, tip: 2, positive: 3 };

export interface Recurring {
  description: string;
  categoryId: string;
  monthlyCents: Cents;
  months: number;
}

/** Possible subscriptions: same merchant in ≥ 2 complete months with amounts within ±5% (docs/08 §2). */
export function findRecurring(txs: Transaction[], months: string[]): Recurring[] {
  const set = new Set(months);
  const groups = new Map<string, Transaction[]>();
  for (const t of txs) {
    if (t.type !== 'expense' || !set.has(monthKey(t.date))) continue;
    const key = t.description.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  const out: Recurring[] = [];
  for (const list of groups.values()) {
    const perMonth = new Map<string, number>();
    for (const t of list) perMonth.set(monthKey(t.date), (perMonth.get(monthKey(t.date)) ?? 0) + 1);
    if (perMonth.size < 2 || [...perMonth.values()].some((n) => n > 1)) continue; // once a month
    const amounts = list.map((t) => t.amountCents);
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);
    if (max > min * 1.05) continue;
    const first = list[0]!;
    if (!['subscriptions', 'entertainment', 'utilities', 'other'].includes(first.categoryId)) continue;
    out.push({ description: first.description, categoryId: first.categoryId, monthlyCents: Math.round(amounts.reduce((a, b) => a + b, 0) / amounts.length) as Cents, months: perMonth.size });
  }
  return out.sort((a, b) => b.monthlyCents - a.monthlyCents);
}

/** Deterministic, rule-based insights for the user's data (docs/08 §2). Never shames; at most `limit`. */
export function buildInsights(data: AppData, currentMonth: string, limit = 10): Insight[] {
  const fmt = (c: number) => formatMoney(c as Cents, { currency: data.profile.currency, locale: data.profile.locale });
  const out: Insight[] = [];
  const ov = overview(data, currentMonth);
  const months = completeMonths(data.transactions, currentMonth);
  const lastMonth = months.at(-1);

  // Negative cash flow in the last complete month
  if (lastMonth) {
    const s = effectiveMonthSummary(data.transactions, lastMonth, data.profile.monthlyIncomeCents);
    if (s.netCents < 0) {
      out.push({ id: 'negative-cash-flow', severity: 'alert', title: `You spent more than you earned in ${monthLabel(lastMonth, 'en-US', 'short')}`,
        body: `Expenses were ${fmt(-s.netCents)} higher than income. Look at your largest categories to find room for next month.`,
        action: { label: 'Review transactions', route: '/transactions' } });
    }
  }

  // Budget status for the current month
  const lines = budgetLines(data, currentMonth);
  const over = lines.filter((l) => l.status === 'over');
  const warn = lines.filter((l) => l.status === 'warning' && l.categoryId !== 'housing' && l.categoryId !== 'debt' && l.categoryId !== 'insurance');
  if (over.length) {
    const l = over[0]!;
    out.push({ id: `budget-over-${l.categoryId}`, severity: 'alert', title: `${category(l.categoryId).name} is over budget`,
      body: `You've spent ${fmt(l.spentCents)} of ${fmt(l.limitCents)} this month (${formatPercent(l.utilization, 'en-US', 0)}).${over.length > 1 ? ` ${over.length - 1} more categor${over.length > 2 ? 'ies are' : 'y is'} over too.` : ''}`,
      action: { label: 'Open budget', route: '/budget' } });
  } else if (warn.length) {
    const l = warn[0]!;
    out.push({ id: `budget-warn-${l.categoryId}`, severity: 'warning', title: `${category(l.categoryId).name} is close to its limit`,
      body: `${fmt(l.remainingCents)} left of ${fmt(l.limitCents)} this month.`, action: { label: 'Open budget', route: '/budget' } });
  }

  // Category spike: last complete month > 130% of the average of earlier complete months
  if (months.length >= 2 && lastMonth) {
    const last = monthSummary(data.transactions, lastMonth);
    const earlier = months.slice(0, -1).map((m) => monthSummary(data.transactions, m));
    let best: { id: string; ratio: number; now: number; avg: number } | null = null;
    for (const c of last.byCategory) {
      if (category(c.categoryId).essential) continue;
      const a = earlier.reduce((s, e) => s + (e.byCategory.find((x) => x.categoryId === c.categoryId)?.cents ?? 0), 0) / earlier.length;
      if (a < 2000) continue; // ignore tiny categories (< $20)
      const ratio = c.cents / a;
      if (ratio > 1.3 && (!best || ratio > best.ratio)) best = { id: c.categoryId, ratio, now: c.cents, avg: a };
    }
    if (best) {
      out.push({ id: `spike-${best.id}`, severity: 'warning', title: `${category(best.id).name} jumped in ${monthLabel(lastMonth, 'en-US', 'short')}`,
        body: `You spent ${fmt(best.now)}, about ${formatPercent(best.ratio - 1, 'en-US', 0)} more than your usual ${fmt(Math.round(best.avg))}.`,
        action: { label: 'See spending', route: '/transactions' } });
    }
  }

  // Emergency fund gap (< 3 months of essentials)
  if (ov.emergencyMonths !== null && ov.emergencyMonths < 3) {
    const target3 = ov.essentialCents * 3;
    out.push({ id: 'emergency-gap', severity: 'tip', title: 'Grow your safety cushion',
      body: `Your emergency savings cover ${ov.emergencyMonths.toFixed(1)} months of essential costs. Reaching 3 months means setting aside ${fmt(target3 - (ov.emergencyCents ?? 0))} more.`,
      action: { label: 'View goals', route: '/goals' } });
  }

  // High-APR debt (≥ 20%)
  const high = data.debts.filter((d) => d.apr >= 0.2 && d.balanceCents > 0).sort((a, b) => b.apr - a.apr)[0];
  if (high) {
    const interest = monthlyInterest(high.balanceCents, high.apr);
    out.push({ id: `high-apr-${high.id}`, severity: 'warning', title: `${high.name} charges ${formatPercent(high.apr)} APR`,
      body: `That costs about ${fmt(interest)} in interest each month. Paying high-APR debt first (the avalanche method) usually saves the most interest.`,
      action: { label: 'Plan debt payoff', route: '/tools/debt' } });
  }

  // Debt plan teaser
  if (data.debts.length > 1) {
    const budget = (data.debts.reduce((s, d) => s + d.minPaymentCents, 0) + 10000) as Cents;
    const a = debtPlan(data.debts, budget, 'avalanche');
    const s = debtPlan(data.debts, budget, 'snowball');
    if (a.kind === 'plan' && s.kind === 'plan' && s.totalInterestCents - a.totalInterestCents > 0) {
      out.push({ id: 'debt-extra-100', severity: 'tip', title: `An extra ${fmt(10000)} a month speeds up debt freedom`,
        body: `With ${fmt(budget)} a month, you'd be debt-free in ${a.months} months using avalanche, saving ${fmt(s.totalInterestCents - a.totalInterestCents)} in interest versus snowball.`,
        action: { label: 'Compare plans', route: '/tools/debt' } });
    }
  }

  // Subscriptions
  const rec = findRecurring(data.transactions, months).filter((r) => r.categoryId === 'subscriptions');
  if (rec.length >= 2) {
    const total = rec.reduce((s, r) => s + r.monthlyCents, 0);
    out.push({ id: 'subscriptions', severity: 'tip', title: `${rec.length} subscriptions cost ${fmt(total)} a month`,
      body: `That's ${fmt(total * 12)} a year. Check that you still use each one: ${rec.map((r) => r.description.split(' (')[0]).join(', ')}.`,
      action: { label: 'See transactions', route: '/transactions' } });
  }

  // Positive reinforcement
  if (ov.avgSavingsRate !== null && ov.avgSavingsRate >= 0.1) {
    out.push({ id: 'savings-rate', severity: 'positive', title: `You save ${formatPercent(ov.avgSavingsRate)} of your take-home pay`,
      body: ov.avgSavingsRate >= 0.2 ? 'That meets the common 20% guideline. Nice work!' : `You're on your way to the common 20% guideline — ${((0.2 - ov.avgSavingsRate) * 100).toFixed(1)} percentage points to go.`,
      action: { label: 'Learn about budgeting', route: '/learn/budgeting' } });
  }
  const nearGoal = data.goals.find((g) => g.savedCents < g.targetCents && g.savedCents / g.targetCents >= 0.75);
  if (nearGoal) {
    out.push({ id: `goal-near-${nearGoal.id}`, severity: 'positive', title: `"${nearGoal.name}" is ${formatPercent(nearGoal.savedCents / nearGoal.targetCents, 'en-US', 0)} funded`,
      body: `Only ${fmt(nearGoal.targetCents - nearGoal.savedCents)} to go.`, action: { label: 'View goals', route: '/goals' } });
  }

  return out.sort((a, b) => RANK[a.severity] - RANK[b.severity]).slice(0, limit);
}
