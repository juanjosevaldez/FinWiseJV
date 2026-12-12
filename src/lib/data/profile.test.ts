import { describe, expect, it } from 'vitest';
import type { Cents } from '../finance/money';
import type { AppData, Transaction } from './types';
import { createDemoData, createEmptyData } from './demo';
import { cleanName, isAppData, migrateV1, parseSaved, PROFILE_MAX_CENTS } from './storage';
import { budgetLines, computeHealth, currentBalance, effectiveIncome, effectiveMonthSummary, overview, unbudgetedIncome } from '../finance/metrics';
import { buildInsights } from '../insights/insights';
import { answer, greetName } from '../insights/assistant';
import { reducer } from '../../app/store';

const TODAY = '2026-12-12';
const c = (dollars: number) => Math.round(dollars * 100) as Cents;
let n = 0;
const tx = (date: string, type: 'income' | 'expense', dollars: number, categoryId = type === 'income' ? 'salary' : 'groceries'): Transaction =>
  ({ id: `t${++n}`, date, description: `${type} ${dollars}`, categoryId, type, amountCents: c(dollars) });

/** Empty profile with the given profile numbers and transactions. */
function personal(p: Partial<AppData['profile']>, transactions: Transaction[] = [], extra: Partial<AppData> = {}): AppData {
  const d = createEmptyData(TODAY);
  return { ...d, ...extra, profile: { ...d.profile, ...p }, transactions };
}

describe('empty profile', () => {
  const empty = createEmptyData(TODAY);
  it('starts with no data and zero amounts', () => {
    expect(empty.mode).toBe('personal');
    expect(empty.transactions).toEqual([]);
    expect(empty.budgets).toEqual({});
    expect(empty.goals).toEqual([]);
    expect(empty.debts).toEqual([]);
    expect(empty.profile).toMatchObject({ name: '', startingBalanceCents: 0, monthlyIncomeCents: 0, grossMonthlyIncomeCents: 0, balanceDate: TODAY, currency: 'USD' });
    expect(isAppData(empty)).toBe(true);
  });
  it('shows no score, no insights and no balance', () => {
    expect(computeHealth(empty, '2026-12').health.kind).toBe('insufficient');
    expect(buildInsights(empty, '2026-12')).toEqual([]);
    expect(currentBalance(empty)).toBe(0);
    expect(unbudgetedIncome(empty)).toBeNull();
  });
  it('assistant greets without a name and does not invent income', () => {
    expect(answer('hello', empty, '2026-12').text.startsWith('Hi there!')).toBe(true);
    expect(answer('What is my income?', empty, '2026-12').link?.route).toBe('/settings');
  });
});

describe('demo data stays available', () => {
  const demo = createDemoData(TODAY);
  it('is marked as demo and valid', () => {
    expect(demo.mode).toBe('demo');
    expect(isAppData(demo)).toBe(true);
    expect(demo.profile.balanceDate).toBe('2026-12-01');
  });
  it('balance = starting balance + this month’s net (transactions before the balance date are not re-added)', () => {
    const net = demo.transactions.filter((t) => t.date >= '2026-12-01').reduce((s, t) => s + (t.type === 'income' ? t.amountCents : -t.amountCents), 0);
    expect(currentBalance(demo)).toBe(c(5200) + net);
  });
});

describe('greeting', () => {
  it('uses the first name, or a neutral fallback', () => {
    expect(greetName('Sam Lee', 'Hi')).toBe('Hi Sam');
    expect(greetName('  ', 'Hi')).toBe('Hi there');
  });
});

describe('starting balance — no double counting', () => {
  it('ignores transactions dated before the balance date', () => {
    const d = personal({ startingBalanceCents: c(1000), balanceDate: '2026-12-10' }, [
      tx('2026-12-01', 'expense', 300), // already inside the starting balance
      tx('2026-12-09', 'income', 2000), // already inside the starting balance
      tx('2026-12-10', 'expense', 50), // on the balance date → counts
      tx('2026-12-11', 'income', 400),
    ]);
    expect(currentBalance(d)).toBe(c(1000 - 50 + 400));
  });
  it('can go negative, but the emergency cushion never does', () => {
    const d = personal({ startingBalanceCents: c(100), balanceDate: '2026-11-01' }, [tx('2026-11-03', 'expense', 250, 'housing')]);
    const ov = overview(d, '2026-12');
    expect(ov.balanceCents).toBe(c(-150));
    expect(ov.liquidCents).toBe(0);
    expect(ov.emergencyMonths).toBe(0);
  });
  it('the balance is the emergency-fund input', () => {
    const d = personal({ startingBalanceCents: c(6000), balanceDate: TODAY }, [tx('2026-11-03', 'expense', 2000, 'housing')]);
    expect(overview(d, '2026-12').emergencyMonths).toBeCloseTo(3, 10);
  });
});

describe('monthly income — recorded wins, never summed', () => {
  it('effectiveIncome picks one source', () => {
    expect(effectiveIncome(c(3000), c(4000))).toEqual({ cents: c(3000), source: 'recorded' });
    expect(effectiveIncome(0 as Cents, c(4000))).toEqual({ cents: c(4000), source: 'planned' });
    expect(effectiveIncome(0 as Cents, 0 as Cents)).toEqual({ cents: 0, source: 'none' });
  });
  it('a month with a recorded paycheck ignores the profile income', () => {
    const txs = [tx('2026-11-01', 'income', 3000), tx('2026-11-05', 'expense', 1000)];
    const s = effectiveMonthSummary(txs, '2026-11', c(4000));
    expect(s.incomeCents).toBe(c(3000));
    expect(s.netCents).toBe(c(2000));
    expect(s.incomeSource).toBe('recorded');
  });
  it('a month with expenses only uses the profile income once', () => {
    const s = effectiveMonthSummary([tx('2026-11-05', 'expense', 1000)], '2026-11', c(4000));
    expect(s.incomeCents).toBe(c(4000));
    expect(s.netCents).toBe(c(3000));
    expect(s.savingsRate).toBeCloseTo(0.75, 10);
  });
  it('overview averages mix sources per month without adding them', () => {
    const d = personal({ monthlyIncomeCents: c(4000) }, [
      tx('2026-09-01', 'income', 3000), tx('2026-09-05', 'expense', 2000),
      tx('2026-10-05', 'expense', 2000), // no income recorded → 4,000 planned
      tx('2026-11-01', 'income', 5000), tx('2026-11-05', 'expense', 2000),
    ]);
    const ov = overview(d, '2026-12');
    expect(ov.avgIncomeCents).toBe(c(4000)); // (3000 + 4000 + 5000) / 3
    expect(ov.avgExpensesCents).toBe(c(2000));
    expect(ov.plannedIncomeMonths).toBe(1);
    expect(ov.positiveMonths).toBe(3);
  });
  it('without profile income, an expenses-only month is negative and flagged', () => {
    const d = personal({}, [tx('2026-11-05', 'expense', 500)]);
    expect(buildInsights(d, '2026-12').map((i) => i.id)).toContain('negative-cash-flow');
    const withIncome = personal({ monthlyIncomeCents: c(3000) }, [tx('2026-11-05', 'expense', 500)]);
    expect(buildInsights(withIncome, '2026-12').map((i) => i.id)).not.toContain('negative-cash-flow');
  });
  it('the health score updates from the user inputs', () => {
    const base = personal({ monthlyIncomeCents: c(4000), startingBalanceCents: c(1000), balanceDate: TODAY }, [
      tx('2026-11-01', 'expense', 1500, 'housing'), tx('2026-11-10', 'expense', 500, 'groceries'),
    ], { budgets: { housing: c(1500), groceries: c(600) } });
    const low = computeHealth(base, '2026-12').health;
    const high = computeHealth({ ...base, profile: { ...base.profile, startingBalanceCents: c(12000) } }, '2026-12').health;
    expect(low.kind).toBe('score');
    expect(high.kind).toBe('score');
    if (low.kind === 'score' && high.kind === 'score') expect(high.score).toBeGreaterThan(low.score);
  });
});

describe('budgets with the profile income', () => {
  it('unbudgetedIncome = income − all limits (can be negative)', () => {
    expect(unbudgetedIncome(personal({ monthlyIncomeCents: c(4000) }, [], { budgets: { housing: c(1500), dining: c(300) } }))).toBe(c(2200));
    expect(unbudgetedIncome(personal({ monthlyIncomeCents: c(1000) }, [], { budgets: { housing: c(1500) } }))).toBe(c(-500));
  });
  it('budget lines follow the user’s own transactions', () => {
    const d = personal({}, [tx('2026-12-02', 'expense', 90, 'dining'), tx('2026-12-03', 'expense', 30, 'dining')], { budgets: { dining: c(100) } });
    const [line] = budgetLines(d, '2026-12');
    expect(line).toMatchObject({ categoryId: 'dining', spentCents: c(120), status: 'over' });
  });
});

describe('profile reducer', () => {
  it('updates only the given fields and cleans the name', () => {
    const s = reducer(createEmptyData(TODAY), { type: 'profile/set', profile: { name: '  Sam\n  Lee  ', monthlyIncomeCents: c(3500) } });
    expect(s.profile).toMatchObject({ name: 'Sam Lee', monthlyIncomeCents: c(3500), startingBalanceCents: 0, balanceDate: TODAY });
  });
  it('reset switches between empty and demo data', () => {
    const demo = reducer(createEmptyData(TODAY), { type: 'reset', data: createDemoData(TODAY) });
    expect(demo.mode).toBe('demo');
    expect(reducer(demo, { type: 'reset', data: createEmptyData(TODAY) }).transactions).toEqual([]);
  });
});

describe('local storage parsing', () => {
  it('round-trips v2 data', () => {
    const d = createDemoData(TODAY);
    expect(parseSaved(JSON.stringify(d), TODAY)).toEqual(d);
  });
  it('rejects corrupted or out-of-range data', () => {
    expect(parseSaved('{not json', TODAY)).toBeNull();
    expect(parseSaved(null, TODAY)).toBeNull();
    const d = createEmptyData(TODAY);
    expect(isAppData({ ...d, mode: 'bank' })).toBe(false);
    expect(isAppData({ ...d, profile: { ...d.profile, startingBalanceCents: -1 } })).toBe(false);
    expect(isAppData({ ...d, profile: { ...d.profile, monthlyIncomeCents: PROFILE_MAX_CENTS + 1 } })).toBe(false);
    expect(isAppData({ ...d, profile: { ...d.profile, balanceDate: 'yesterday' } })).toBe(false);
    expect(isAppData({ ...d, profile: { ...d.profile, name: 'x'.repeat(41) } })).toBe(false);
  });
  it('migrates v0.1 demo data: old savings become the balance as of today', () => {
    const v2 = createDemoData(TODAY);
    const v1 = {
      version: 1,
      profile: { name: 'Alex Rivera', grossMonthlyIncomeCents: c(5400), liquidSavingsCents: c(5200), currency: 'USD', locale: 'en-US' },
      transactions: v2.transactions, budgets: v2.budgets, goals: v2.goals, debts: v2.debts,
    };
    const m = migrateV1(v1, TODAY)!;
    expect(isAppData(m)).toBe(true);
    expect(m.mode).toBe('demo');
    expect(m.profile).toMatchObject({ startingBalanceCents: c(5200), balanceDate: TODAY, grossMonthlyIncomeCents: c(5400), monthlyIncomeCents: 0 });
    // Only today's transactions move the migrated balance; history is not added again.
    const todayNet = v2.transactions.filter((t) => t.date === TODAY).reduce((s, t) => s + (t.type === 'income' ? t.amountCents : -t.amountCents), 0);
    expect(currentBalance(m)).toBe(c(5200) + todayNet);
    expect(parseSaved(JSON.stringify(v1), TODAY)).toEqual(m);
  });
  it('cleanName strips control characters and limits length', () => {
    expect(cleanName('A\u0000li\tce')).toBe('A li ce');
    expect(cleanName('y'.repeat(60))).toHaveLength(40);
  });
});
