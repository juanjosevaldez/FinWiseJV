import type { Cents } from '../finance/money';
import type { AppData } from './types';

/** Data stays in this browser's localStorage only. No accounts, no cloud. */
export const STORAGE_KEY = 'finwise-data-v2';
/** Key used by v0.1 (demo only). Read once for migration, then removed. */
export const LEGACY_STORAGE_KEY = 'finwise-demo-v1';

export const NAME_MAX = 40;
/** Upper bound for profile amounts ($100 million) — keeps typos from breaking the math. */
export const PROFILE_MAX_CENTS = 10_000_000_000;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isAmount = (v: unknown) => isNum(v) && Number.isInteger(v) && v >= 0 && v <= PROFILE_MAX_CENTS;

/** Clean a display name: single spaces, no control characters, at most NAME_MAX characters. */
export function cleanName(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

function validLists(o: Record<string, unknown>): boolean {
  if (!isObj(o.budgets) || !Array.isArray(o.transactions) || !Array.isArray(o.goals) || !Array.isArray(o.debts)) return false;
  if (!Object.values(o.budgets).every(isNum)) return false;
  return (
    o.transactions.every((t) => isObj(t) && typeof t.id === 'string' && isDate(t.date) && typeof t.description === 'string' && typeof t.categoryId === 'string' && (t.type === 'income' || t.type === 'expense') && isNum(t.amountCents)) &&
    o.goals.every((g) => isObj(g) && typeof g.id === 'string' && typeof g.name === 'string' && typeof g.emoji === 'string' && isNum(g.targetCents) && isNum(g.savedCents) && isNum(g.monthlyCents) && isNum(g.annualRate)) &&
    o.debts.every((d) => isObj(d) && typeof d.id === 'string' && typeof d.name === 'string' && isNum(d.balanceCents) && isNum(d.apr) && isNum(d.minPaymentCents))
  );
}

/** Full structural check of saved v2 data. */
export function isAppData(x: unknown): x is AppData {
  if (!isObj(x)) return false;
  if (x.version !== 2 || (x.mode !== 'demo' && x.mode !== 'personal') || !isObj(x.profile)) return false;
  const p = x.profile;
  if (typeof p.name !== 'string' || p.name.length > NAME_MAX) return false;
  if (!isAmount(p.startingBalanceCents) || !isDate(p.balanceDate) || !(p.emergencySavingsCents === null || isAmount(p.emergencySavingsCents)) || !isAmount(p.monthlyIncomeCents) || !isAmount(p.grossMonthlyIncomeCents)) return false;
  if (typeof p.currency !== 'string' || typeof p.locale !== 'string') return false;
  return validLists(x);
}

/**
 * v1 (demo only) → v2. The old "savings" number becomes the starting balance as of `today`, so no
 * past transaction is added to it. Dedicated emergency savings can't be split out of it → null.
 */
export function migrateV1(x: unknown, today: string): AppData | null {
  if (!isObj(x) || x.version !== 1 || !isObj(x.profile) || !validLists(x)) return null;
  const p = x.profile;
  if (typeof p.name !== 'string' || !isNum(p.grossMonthlyIncomeCents) || !isNum(p.liquidSavingsCents) || typeof p.currency !== 'string' || typeof p.locale !== 'string') return null;
  const amt = (v: number) => Math.min(PROFILE_MAX_CENTS, Math.max(0, Math.round(v))) as Cents;
  return {
    version: 2,
    mode: 'demo',
    profile: {
      name: cleanName(p.name),
      startingBalanceCents: amt(p.liquidSavingsCents),
      balanceDate: today,
      emergencySavingsCents: null,
      monthlyIncomeCents: 0 as Cents,
      grossMonthlyIncomeCents: amt(p.grossMonthlyIncomeCents),
      currency: p.currency,
      locale: p.locale,
    },
    transactions: x.transactions as AppData['transactions'],
    budgets: x.budgets as AppData['budgets'],
    goals: x.goals as AppData['goals'],
    debts: x.debts as AppData['debts'],
  };
}

/** Parse saved JSON (v2, or v1 to migrate). Returns null for anything missing, corrupted or unknown. */
export function parseSaved(raw: string | null, today: string): AppData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isAppData(parsed)) return parsed;
    return migrateV1(parsed, today);
  } catch {
    return null;
  }
}
