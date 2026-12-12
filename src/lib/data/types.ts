import type { Cents } from '../finance/money';

export type TxType = 'income' | 'expense';
export interface Category {
  id: string;
  name: string;
  type: TxType;
  essential?: boolean;
  color: string; // chart color (non-text use)
  emoji: string;
}
export interface Transaction {
  id: string;
  date: string; // ISO yyyy-mm-dd
  description: string;
  categoryId: string;
  type: TxType;
  amountCents: Cents; // always positive; sign comes from type
}
export interface Goal {
  id: string;
  name: string;
  emoji: string;
  targetCents: Cents;
  savedCents: Cents;
  monthlyCents: Cents;
  annualRate: number;
}
export interface Debt {
  id: string;
  name: string;
  balanceCents: Cents;
  apr: number;
  minPaymentCents: Cents;
}
export interface Profile {
  name: string;
  grossMonthlyIncomeCents: Cents;
  liquidSavingsCents: Cents; // emergency / liquid savings (fictional)
  currency: string;
  locale: string;
}
export interface AppData {
  version: 1;
  profile: Profile;
  transactions: Transaction[];
  budgets: Record<string, Cents>; // categoryId → monthly limit
  goals: Goal[];
  debts: Debt[];
}
