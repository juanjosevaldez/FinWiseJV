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
/**
 * The user's profile, kept only in this browser.
 * - startingBalanceCents is the cash in checking + savings at the end of `balanceDate`. Only
 *   transactions dated after that day change it, so money already in the balance is never counted twice.
 * - emergencySavingsCents is the part of that balance the user keeps only for emergencies. It is
 *   part of the balance, never added to it; null = not set (the emergency indicator is unavailable).
 * - monthlyIncomeCents is planned take-home pay. It is used only for a month with no recorded
 *   income and is never added on top of recorded income.
 */
export interface Profile {
  name: string; // optional display name ('' = not set)
  startingBalanceCents: Cents;
  balanceDate: string; // ISO yyyy-mm-dd
  emergencySavingsCents: Cents | null;
  monthlyIncomeCents: Cents; // planned take-home income (0 = not set)
  grossMonthlyIncomeCents: Cents; // before taxes, optional (0 = not set); used for debt-to-income
  currency: string;
  locale: string;
}
/** 'demo' = the fictional household; 'personal' = the user's own profile (starts empty). */
export type DataMode = 'demo' | 'personal';
export interface AppData {
  version: 2;
  mode: DataMode;
  profile: Profile;
  transactions: Transaction[];
  budgets: Record<string, Cents>; // categoryId → monthly limit
  goals: Goal[];
  debts: Debt[];
}
