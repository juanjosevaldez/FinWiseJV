import type { Cents } from './money';

/** Inputs for the Financial Health Score — docs/03 §3. All money values are monthly averages in cents. */
export interface HealthInputs {
  netIncomeCents?: Cents; // 3-month average take-home income
  expensesCents?: Cents; // 3-month average expenses
  grossIncomeCents?: Cents;
  debtPaymentsCents?: Cents; // scheduled monthly debt payments
  liquidSavingsCents?: Cents;
  essentialExpensesCents?: Cents;
  categoriesWithinLimit?: number;
  categoriesWithLimit?: number;
  positiveMonths?: number; // among the last `monthsObserved`
  monthsObserved?: number; // complete months available (max 3)
}

export type ComponentId = 'savingsRate' | 'debtBurden' | 'emergency' | 'budget' | 'cashFlow';
export interface ScoreComponent {
  id: ComponentId;
  label: string;
  weight: number;
  available: boolean;
  points: number; // unrounded
  metric: number | null; // ratio, months or fraction
  note?: string;
}
export type Band = 'Needs attention' | 'Building' | 'Good' | 'Strong';
export type HealthScoreResult =
  | { kind: 'score'; score: number; band: Band; partial: boolean; available: number; components: ScoreComponent[]; dtiEstimated: boolean }
  | { kind: 'insufficient'; reason: 'NO_COMPLETE_MONTH' | 'TOO_FEW_COMPONENTS'; components: ScoreComponent[] };

export const SCORE_VERSION = 'v1';
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function band(score: number): Band {
  // docs/03 §3.1 bands
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Building';
  return 'Needs attention';
}

/** Financial Health Score 0–100 (educational, NOT a credit score). docs/03 §3.1–3.2 */
export function healthScore(inp: HealthInputs): HealthScoreResult {
  const comps: ScoreComponent[] = [];
  const income = inp.netIncomeCents ?? 0;
  const hasIncome = income > 0;

  // Savings rate (§2.2): 25 × clamp(SR / 0.20, 0, 1)
  if (hasIncome && inp.expensesCents !== undefined) {
    const sr = (income - inp.expensesCents) / income;
    comps.push({ id: 'savingsRate', label: 'Savings rate', weight: 25, available: true, metric: sr, points: 25 * clamp(sr / 0.2, 0, 1) });
  } else comps.push({ id: 'savingsRate', label: 'Savings rate', weight: 25, available: false, metric: null, points: 0 });

  // Debt burden (§2.3): 25 if DTI ≤ 15%, 0 if ≥ 50%, linear between
  const dtiBase = inp.grossIncomeCents && inp.grossIncomeCents > 0 ? inp.grossIncomeCents : hasIncome ? income : 0;
  const dtiEstimated = !(inp.grossIncomeCents && inp.grossIncomeCents > 0);
  if (dtiBase > 0) {
    const dti = (inp.debtPaymentsCents ?? 0) / dtiBase;
    const pts = dti <= 0.15 ? 25 : dti >= 0.5 ? 0 : (25 * (0.5 - dti)) / 0.35;
    comps.push({ id: 'debtBurden', label: 'Debt-to-income', weight: 25, available: true, metric: dti, points: pts, note: dtiEstimated ? 'Estimated from take-home pay' : undefined });
  } else comps.push({ id: 'debtBurden', label: 'Debt-to-income', weight: 25, available: false, metric: null, points: 0 });

  // Emergency coverage (§2.4): 25 × clamp(months / 6, 0, 1)
  if (inp.liquidSavingsCents !== undefined && inp.essentialExpensesCents && inp.essentialExpensesCents > 0) {
    const months = inp.liquidSavingsCents / inp.essentialExpensesCents;
    comps.push({ id: 'emergency', label: 'Emergency fund', weight: 25, available: true, metric: months, points: 25 * clamp(months / 6, 0, 1) });
  } else comps.push({ id: 'emergency', label: 'Emergency fund', weight: 25, available: false, metric: null, points: 0 });

  // Budget adherence (§2.5): 15 × adherence
  if (inp.categoriesWithLimit && inp.categoriesWithLimit > 0) {
    const adh = clamp((inp.categoriesWithinLimit ?? 0) / inp.categoriesWithLimit, 0, 1);
    comps.push({ id: 'budget', label: 'Budget adherence', weight: 15, available: true, metric: adh, points: 15 * adh });
  } else comps.push({ id: 'budget', label: 'Budget adherence', weight: 15, available: false, metric: null, points: 0 });

  // Cash-flow stability: 10 × positive_months / 3
  if (inp.monthsObserved && inp.monthsObserved > 0) {
    const frac = clamp((inp.positiveMonths ?? 0) / 3, 0, 1); // §3.1: 10 × positive_months / 3
    comps.push({ id: 'cashFlow', label: 'Cash-flow stability', weight: 10, available: true, metric: frac, points: 10 * frac });
  } else comps.push({ id: 'cashFlow', label: 'Cash-flow stability', weight: 10, available: false, metric: null, points: 0 });

  if (!inp.monthsObserved || inp.monthsObserved < 1) return { kind: 'insufficient', reason: 'NO_COMPLETE_MONTH', components: comps };
  const avail = comps.filter((c) => c.available);
  if (avail.length < 3) return { kind: 'insufficient', reason: 'TOO_FEW_COMPONENTS', components: comps };
  const points = avail.reduce((s, c) => s + c.points, 0);
  const weights = avail.reduce((s, c) => s + c.weight, 0);
  const score = Math.round((100 * points) / weights); // re-normalized (§3.2); equals Σ points when all 5 are present
  return { kind: 'score', score, band: band(score), partial: avail.length < 5, available: avail.length, components: comps, dtiEstimated };
}
