import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppData, Debt, Goal, Profile, Transaction } from '../lib/data/types';
import { createDemoData, createEmptyData } from '../lib/data/demo';
import { localToday, monthKey } from '../lib/data/dates';
import { cleanName, LEGACY_STORAGE_KEY, parseSaved, STORAGE_KEY } from '../lib/data/storage';
import type { Cents } from '../lib/finance/money';

/** Editable profile fields. The data mode, currency and locale are not edited here. */
export type ProfileUpdate = Partial<Pick<Profile, 'name' | 'startingBalanceCents' | 'balanceDate' | 'emergencySavingsCents' | 'monthlyIncomeCents' | 'grossMonthlyIncomeCents'>>;

export type Action =
  | { type: 'tx/upsert'; tx: Transaction }
  | { type: 'tx/delete'; id: string }
  | { type: 'budget/set'; categoryId: string; limitCents: Cents }
  | { type: 'goal/upsert'; goal: Goal }
  | { type: 'goal/delete'; id: string }
  | { type: 'debt/upsert'; debt: Debt }
  | { type: 'debt/delete'; id: string }
  | { type: 'profile/set'; profile: ProfileUpdate }
  | { type: 'reset'; data: AppData };

function sortTx(txs: Transaction[]): Transaction[] {
  return [...txs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
}

export function reducer(state: AppData, a: Action): AppData {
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
    case 'profile/set': {
      const u = a.profile;
      const profile: Profile = { ...state.profile };
      if (u.name !== undefined) profile.name = cleanName(u.name);
      if (u.startingBalanceCents !== undefined) profile.startingBalanceCents = u.startingBalanceCents;
      if (u.balanceDate !== undefined) profile.balanceDate = u.balanceDate;
      if (u.emergencySavingsCents !== undefined) profile.emergencySavingsCents = u.emergencySavingsCents;
      if (u.monthlyIncomeCents !== undefined) profile.monthlyIncomeCents = u.monthlyIncomeCents;
      if (u.grossMonthlyIncomeCents !== undefined) profile.grossMonthlyIncomeCents = u.grossMonthlyIncomeCents;
      return { ...state, profile };
    }
    case 'reset':
      return a.data;
  }
}

function load(today: string): AppData {
  try {
    const saved = parseSaved(localStorage.getItem(STORAGE_KEY), today);
    if (saved) return saved;
    const legacy = parseSaved(localStorage.getItem(LEGACY_STORAGE_KEY), today);
    if (legacy) return legacy;
  } catch {
    /* storage unavailable → fresh demo */
  }
  return createDemoData(today);
}

interface Store {
  data: AppData;
  dispatch: (a: Action) => void;
  today: string;
  currentMonth: string;
  /** Replace everything with the fictional demo household. */
  resetDemo: () => void;
  /** Replace everything with an empty personal profile (keeps the name if one was set). */
  startEmpty: () => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const today = useMemo(() => localToday(), []);
  const [data, dispatch] = useReducer(reducer, today, load);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* storage full or disabled: the app still works in memory */
    }
  }, [data]);
  const value = useMemo<Store>(
    () => ({
      data,
      dispatch,
      today,
      currentMonth: monthKey(today),
      resetDemo: () => dispatch({ type: 'reset', data: createDemoData(today) }),
      startEmpty: () => dispatch({ type: 'reset', data: createEmptyData(today, { name: data.mode === 'personal' ? data.profile.name : '' }) }),
    }),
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
