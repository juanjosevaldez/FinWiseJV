import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppData, Debt, Goal, Transaction } from '../lib/data/types';
import { createDemoData } from '../lib/data/demo';
import { localToday, monthKey } from '../lib/data/dates';
import type { Cents } from '../lib/finance/money';

/** Demo state only: fictional data kept in this browser's localStorage. No accounts, no cloud. */
const STORAGE_KEY = 'finwise-demo-v1';

type Action =
  | { type: 'tx/upsert'; tx: Transaction }
  | { type: 'tx/delete'; id: string }
  | { type: 'budget/set'; categoryId: string; limitCents: Cents }
  | { type: 'goal/upsert'; goal: Goal }
  | { type: 'goal/delete'; id: string }
  | { type: 'debt/upsert'; debt: Debt }
  | { type: 'debt/delete'; id: string }
  | { type: 'profile/set'; liquidSavingsCents?: Cents; grossMonthlyIncomeCents?: Cents }
  | { type: 'reset'; data: AppData };

function sortTx(txs: Transaction[]): Transaction[] {
  return [...txs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
}

function reducer(state: AppData, a: Action): AppData {
  switch (a.type) {
    case 'tx/upsert': {
      const exists = state.transactions.some((t) => t.id === a.tx.id);
      const txs = exists ? state.transactions.map((t) => (t.id === a.tx.id ? a.tx : t)) : [a.tx, ...state.transactions];
      return { ...state, transactions: sortTx(txs) };
    }
    case 'tx/delete':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== a.id) };
    case 'budget/set': {
      const budgets = { ...state.budgets };
      if (a.limitCents > 0) budgets[a.categoryId] = a.limitCents;
      else delete budgets[a.categoryId];
      return { ...state, budgets };
    }
    case 'goal/upsert': {
      const exists = state.goals.some((g) => g.id === a.goal.id);
      return { ...state, goals: exists ? state.goals.map((g) => (g.id === a.goal.id ? a.goal : g)) : [...state.goals, a.goal] };
    }
    case 'goal/delete':
      return { ...state, goals: state.goals.filter((g) => g.id !== a.id) };
    case 'debt/upsert': {
      const exists = state.debts.some((d) => d.id === a.debt.id);
      return { ...state, debts: exists ? state.debts.map((d) => (d.id === a.debt.id ? a.debt : d)) : [...state.debts, a.debt] };
    }
    case 'debt/delete':
      return { ...state, debts: state.debts.filter((d) => d.id !== a.id) };
    case 'profile/set':
      return {
        ...state,
        profile: {
          ...state.profile,
          ...(a.liquidSavingsCents !== undefined ? { liquidSavingsCents: a.liquidSavingsCents } : {}),
          ...(a.grossMonthlyIncomeCents !== undefined ? { grossMonthlyIncomeCents: a.grossMonthlyIncomeCents } : {}),
        },
      };
    case 'reset':
      return a.data;
  }
}

function isAppData(x: unknown): x is AppData {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
  const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  if (o.version !== 1 || !isObj(o.profile) || !isObj(o.budgets)) return false;
  if (!Array.isArray(o.transactions) || !Array.isArray(o.goals) || !Array.isArray(o.debts)) return false;
  const p = o.profile;
  if (typeof p.name !== 'string' || !isNum(p.grossMonthlyIncomeCents) || !isNum(p.liquidSavingsCents) || typeof p.currency !== 'string' || typeof p.locale !== 'string') return false;
  if (!Object.values(o.budgets).every(isNum)) return false;
  return (
    o.transactions.every((t) => isObj(t) && typeof t.id === 'string' && typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && typeof t.description === 'string' && typeof t.categoryId === 'string' && (t.type === 'income' || t.type === 'expense') && isNum(t.amountCents)) &&
    o.goals.every((g) => isObj(g) && typeof g.id === 'string' && typeof g.name === 'string' && typeof g.emoji === 'string' && isNum(g.targetCents) && isNum(g.savedCents) && isNum(g.monthlyCents) && isNum(g.annualRate)) &&
    o.debts.every((d) => isObj(d) && typeof d.id === 'string' && typeof d.name === 'string' && isNum(d.balanceCents) && isNum(d.apr) && isNum(d.minPaymentCents))
  );
}

function load(today: string): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAppData(parsed)) return parsed;
    }
  } catch {
    /* corrupted or unavailable storage → fresh demo */
  }
  return createDemoData(today);
}

interface Store {
  data: AppData;
  dispatch: (a: Action) => void;
  today: string;
  currentMonth: string;
  resetDemo: () => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const today = useMemo(() => localToday(), []);
  const [data, dispatch] = useReducer(reducer, today, load);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or disabled: the demo still works in memory */
    }
  }, [data]);
  const value = useMemo<Store>(
    () => ({ data, dispatch, today, currentMonth: monthKey(today), resetDemo: () => dispatch({ type: 'reset', data: createDemoData(today) }) }),
    [data, today],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
