import type { Cents } from '../finance/money';
import type { AppData, Profile, Transaction } from './types';
import { addMonths, lastDayOfMonth, monthKey } from './dates';

/**
 * Fictional demo household ("Alex Rivera"). Every name, merchant and amount is invented.
 * Generated relative to `today` (passed in, never read from the clock here) so the demo always
 * shows the three complete months before the current month plus the current month to date.
 */
const $ = (d: number) => Math.round(d * 100) as Cents;

type Template = { day: number; description: string; categoryId: string; type: 'income' | 'expense'; amount: number[] };

// amount[i] is used for month offset i (0 = 3 months ago … 3 = current month)
const TEMPLATES: Template[] = [
  { day: 1, description: 'Paycheck — Northwind Studio', categoryId: 'salary', type: 'income', amount: [2100, 2100, 2100, 2100] },
  { day: 12, description: 'Paycheck — Northwind Studio', categoryId: 'salary', type: 'income', amount: [2100, 2100, 2100, 2100] },
  { day: 22, description: 'Logo design project', categoryId: 'freelance', type: 'income', amount: [350, 0, 420, 0] },
  { day: 2, description: 'Rent — Maple Court Apartments', categoryId: 'housing', type: 'expense', amount: [1450, 1450, 1450, 1450] },
  { day: 6, description: 'City Power & Water', categoryId: 'utilities', type: 'expense', amount: [118.4, 124.9, 131.25, 128.6] },
  { day: 9, description: 'Bluewave Internet', categoryId: 'utilities', type: 'expense', amount: [45, 45, 45, 45] },
  { day: 4, description: 'FreshMart groceries', categoryId: 'groceries', type: 'expense', amount: [132.45, 118.2, 141.75, 126.3] },
  { day: 11, description: 'FreshMart groceries', categoryId: 'groceries', type: 'expense', amount: [98.6, 121.35, 109.9, 104.15] },
  { day: 18, description: 'Green Basket Market', categoryId: 'groceries', type: 'expense', amount: [124.1, 112.8, 151.6, 0] },
  { day: 26, description: 'FreshMart groceries', categoryId: 'groceries', type: 'expense', amount: [116.75, 129.4, 138.2, 0] },
  { day: 3, description: 'Metro transit pass', categoryId: 'transport', type: 'expense', amount: [86, 86, 86, 86] },
  { day: 12, description: 'QuickFuel gas station', categoryId: 'transport', type: 'expense', amount: [58.3, 61.75, 54.9, 57.4] },
  { day: 24, description: 'QuickFuel gas station', categoryId: 'transport', type: 'expense', amount: [52.15, 49.8, 63.2, 0] },
  { day: 17, description: 'AutoCare repair shop', categoryId: 'transport', type: 'expense', amount: [0, 860, 0, 0] },
  { day: 5, description: 'SafeHarbor auto & renters insurance', categoryId: 'insurance', type: 'expense', amount: [142, 142, 142, 142] },
  { day: 19, description: 'Wellness Clinic copay', categoryId: 'health', type: 'expense', amount: [35, 0, 40, 0] },
  { day: 7, description: 'Riverside Pharmacy', categoryId: 'health', type: 'expense', amount: [18.9, 22.4, 16.75, 21.3] },
  { day: 8, description: 'Card payment — Horizon Card', categoryId: 'debt', type: 'expense', amount: [96, 96, 96, 96] },
  { day: 10, description: 'Car loan — Pinecrest Credit Union', categoryId: 'debt', type: 'expense', amount: [285, 285, 285, 285] },
  { day: 9, description: 'Store card — Maple Home Goods', categoryId: 'debt', type: 'expense', amount: [30, 30, 30, 30] },
  { day: 14, description: 'Student loan servicer', categoryId: 'debt', type: 'expense', amount: [165, 165, 165, 0] },
  { day: 6, description: 'Café Aurora', categoryId: 'dining', type: 'expense', amount: [24.5, 31.2, 28.75, 26.4] },
  { day: 13, description: 'Luna Ramen', categoryId: 'dining', type: 'expense', amount: [48.6, 52.3, 61.9, 0] },
  { day: 20, description: 'Pizzeria Sole', categoryId: 'dining', type: 'expense', amount: [39.8, 44.15, 72.4, 0] },
  { day: 27, description: 'Weekend brunch — Copper Kettle', categoryId: 'dining', type: 'expense', amount: [56.3, 47.9, 98.45, 0] },
  { day: 10, description: 'Cinema Starlight', categoryId: 'entertainment', type: 'expense', amount: [32, 28, 36, 30] },
  { day: 23, description: 'Concert tickets — Riverfront Hall', categoryId: 'entertainment', type: 'expense', amount: [0, 0, 120, 0] },
  { day: 16, description: 'Urban Threads clothing', categoryId: 'shopping', type: 'expense', amount: [84.99, 62.5, 149.9, 0] },
  { day: 21, description: 'HomeGoods Depot', categoryId: 'shopping', type: 'expense', amount: [45.3, 38.75, 96.2, 0] },
  { day: 1, description: 'Streamly (video streaming)', categoryId: 'subscriptions', type: 'expense', amount: [15.99, 15.99, 15.99, 15.99] },
  { day: 3, description: 'MusicBox Premium', categoryId: 'subscriptions', type: 'expense', amount: [10.99, 10.99, 10.99, 10.99] },
  { day: 5, description: 'FitLife Gym membership', categoryId: 'subscriptions', type: 'expense', amount: [39, 39, 39, 39] },
  { day: 12, description: 'CloudBox storage', categoryId: 'subscriptions', type: 'expense', amount: [2.99, 2.99, 2.99, 2.99] },
];

export function createDemoData(today: string): AppData {
  const currentMonth = monthKey(today);
  const todayDay = Number(today.slice(8, 10));
  const transactions: Transaction[] = [];
  let n = 0;
  for (let offset = 0; offset < 4; offset++) {
    const mk = addMonths(currentMonth, offset - 3);
    for (const t of TEMPLATES) {
      const amount = t.amount[offset] ?? 0;
      if (amount <= 0) continue;
      if (offset === 3 && t.day > todayDay) continue; // current month: only up to today
      const date = `${mk}-${String(t.day).padStart(2, '0')}`;
      transactions.push({ id: `demo-${++n}`, date, description: t.description, categoryId: t.categoryId, type: t.type, amountCents: $(amount) });
    }
  }
  transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return {
    version: 2,
    mode: 'demo',
    profile: {
      name: 'Alex Rivera',
      // Balance at the end of last month; this month's transactions move it from there.
      startingBalanceCents: $(5200),
      balanceDate: lastDayOfMonth(addMonths(currentMonth, -1)),
      emergencySavingsCents: $(3000), // part of the balance above, not added to it
      monthlyIncomeCents: $(4200),
      grossMonthlyIncomeCents: $(5400),
      currency: 'USD',
      locale: 'en-US',
    },
    transactions,
    budgets: {
      housing: $(1450), utilities: $(190), groceries: $(500), transport: $(260), insurance: $(145), health: $(80),
      debt: $(576), dining: $(200), entertainment: $(80), shopping: $(200), subscriptions: $(70),
    },
    goals: [
      { id: 'g1', name: 'Emergency fund', emoji: '🛟', targetCents: $(18000), savedCents: $(3000), monthlyCents: $(300), annualRate: 0.04 },
      { id: 'g2', name: 'Trip to Lisbon', emoji: '✈️', targetCents: $(2400), savedCents: $(850), monthlyCents: $(150), annualRate: 0 },
      { id: 'g3', name: 'New laptop', emoji: '💻', targetCents: $(1600), savedCents: $(1240), monthlyCents: $(100), annualRate: 0 },
    ],
    debts: [
      { id: 'd1', name: 'Horizon credit card', balanceCents: $(3200), apr: 0.229, minPaymentCents: $(96) },
      { id: 'd4', name: 'Store card', balanceCents: $(850), apr: 0.179, minPaymentCents: $(30) },
      { id: 'd2', name: 'Car loan', balanceCents: $(9400), apr: 0.069, minPaymentCents: $(285) },
      { id: 'd3', name: 'Student loan', balanceCents: $(14800), apr: 0.055, minPaymentCents: $(165) },
    ],
  };
}

/** An empty personal profile: no transactions, budgets, goals or debts. */
export function createEmptyData(today: string, profile: Partial<Pick<Profile, 'name'>> = {}): AppData {
  return {
    version: 2,
    mode: 'personal',
    profile: {
      name: profile.name ?? '',
      startingBalanceCents: 0 as Cents,
      balanceDate: today,
      emergencySavingsCents: null,
      monthlyIncomeCents: 0 as Cents,
      grossMonthlyIncomeCents: 0 as Cents,
      currency: 'USD',
      locale: 'en-US',
    },
    transactions: [],
    budgets: {},
    goals: [],
    debts: [],
  };
}
