import type { Category } from './types';

// Chart colors are used for non-text marks only, always alongside text labels.
export const CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', type: 'income', color: '#15803D', emoji: '💼' },
  { id: 'freelance', name: 'Freelance', type: 'income', color: '#0E7490', emoji: '🧑‍💻' },
  { id: 'other-income', name: 'Other income', type: 'income', color: '#4D7C0F', emoji: '🎁' },
  { id: 'housing', name: 'Housing', type: 'expense', essential: true, color: '#14532D', emoji: '🏠' },
  { id: 'utilities', name: 'Utilities', type: 'expense', essential: true, color: '#0F766E', emoji: '💡' },
  { id: 'groceries', name: 'Groceries', type: 'expense', essential: true, color: '#65A30D', emoji: '🛒' },
  { id: 'transport', name: 'Transport', type: 'expense', essential: true, color: '#0369A1', emoji: '🚗' },
  { id: 'insurance', name: 'Insurance', type: 'expense', essential: true, color: '#475569', emoji: '🛡️' },
  { id: 'health', name: 'Health', type: 'expense', essential: true, color: '#BE185D', emoji: '🩺' },
  { id: 'debt', name: 'Debt payments', type: 'expense', essential: true, color: '#7C3AED', emoji: '💳' },
  { id: 'dining', name: 'Dining out', type: 'expense', color: '#D97706', emoji: '🍽️' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', color: '#DB2777', emoji: '🎬' },
  { id: 'shopping', name: 'Shopping', type: 'expense', color: '#9333EA', emoji: '🛍️' },
  { id: 'subscriptions', name: 'Subscriptions', type: 'expense', color: '#2563EB', emoji: '🔁' },
  { id: 'other', name: 'Other', type: 'expense', color: '#64748B', emoji: '📦' },
];

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));
export function category(id: string): Category {
  return byId.get(id) ?? byId.get('other')!;
}
export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.type === 'expense');
export const INCOME_CATEGORIES = CATEGORIES.filter((c) => c.type === 'income');
