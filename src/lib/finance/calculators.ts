import Decimal from 'decimal.js';
import { type Cents, roundCents } from './money';

const MAX_MONTHS = 600; // docs/03 §1 term limits and §4.6 safety cap

function assertRate(rate: number, name = 'rate'): void {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) throw new RangeError(`${name} must be between 0 and 100%`);
}
function assertAmount(value: number, name = 'amount'): void {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be zero or more`);
}

/* ---------- §2.6 APR ↔ APY ---------- */
/** APY from a nominal APR compounded n times per year. docs/03 §2.6 */
export function aprToApy(apr: number, periodsPerYear = 12): number {
  return new Decimal(1).plus(new Decimal(apr).dividedBy(periodsPerYear)).pow(periodsPerYear).minus(1).toNumber();
}

/* ---------- §4.2 Loan payment ---------- */
export interface AmortizationRow {
  month: number;
  paymentCents: Cents;
  interestCents: Cents;
  principalCents: Cents;
  balanceCents: Cents;
}
export interface LoanResult {
  paymentCents: Cents;
  totalInterestCents: Cents;
  totalPaidCents: Cents;
  schedule: AmortizationRow[];
}

/** Monthly payment for a fully amortizing fixed-rate loan; `apr` is the nominal APR. docs/03 §4.2 */
export function loanPayment(principalCents: Cents, apr: number, months: number): Cents {
  assertAmount(principalCents, 'principal');
  assertRate(apr, 'APR');
  if (!Number.isInteger(months) || months < 1 || months > MAX_MONTHS) throw new RangeError('Term must be 1–600 months');
  const L = new Decimal(principalCents);
  if (apr === 0) return roundCents(L.dividedBy(months));
  const r = new Decimal(apr).dividedBy(12);
  const denom = new Decimal(1).minus(new Decimal(1).plus(r).pow(-months));
  return roundCents(L.times(r).dividedBy(denom));
}

/** Payment, total interest and schedule; interest rounded per period, last payment clears the balance. docs/03 §4.2 */
export function loanSchedule(principalCents: Cents, apr: number, months: number): LoanResult {
  const payment = loanPayment(principalCents, apr, months);
  const r = new Decimal(apr).dividedBy(12);
  let balance = principalCents as number;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule: AmortizationRow[] = [];
  for (let k = 1; k <= months && balance > 0; k++) {
    const interest = roundCents(r.times(balance));
    let pay = payment as number;
    if (k === months || pay > balance + interest) pay = balance + interest;
    const principal = pay - interest;
    balance -= principal;
    totalInterest += interest;
    totalPaid += pay;
    schedule.push({
      month: k,
      paymentCents: pay as Cents,
      interestCents: interest,
      principalCents: principal as Cents,
      balanceCents: balance as Cents,
    });
  }
  return { paymentCents: payment, totalInterestCents: totalInterest as Cents, totalPaidCents: totalPaid as Cents, schedule };
}

/* ---------- §4.3 Credit card repayment ---------- */
export type CardPayoffResult =
  | { kind: 'paid'; months: number; totalInterestCents: Cents; totalPaidCents: Cents; firstMonthInterestCents: Cents; closedFormMonths: number; balances: Cents[] }
  | { kind: 'never'; monthlyInterestCents: Cents };

/** Months to pay a card balance with a fixed monthly payment (monthly approximation). docs/03 §4.3 */
export function cardPayoff(balanceCents: Cents, apr: number, paymentCents: Cents): CardPayoffResult {
  assertAmount(balanceCents, 'balance');
  assertAmount(paymentCents, 'payment');
  assertRate(apr, 'APR');
  const r = new Decimal(apr).dividedBy(12);
  const firstInterest = roundCents(r.times(balanceCents));
  if (balanceCents === 0) {
    return { kind: 'paid', months: 0, totalInterestCents: 0 as Cents, totalPaidCents: 0 as Cents, firstMonthInterestCents: 0 as Cents, closedFormMonths: 0, balances: [] };
  }
  if (paymentCents <= firstInterest || paymentCents === 0) return { kind: 'never', monthlyInterestCents: firstInterest };

  const closedFormMonths =
    apr === 0
      ? balanceCents / paymentCents
      : new Decimal(1).minus(r.times(balanceCents).dividedBy(paymentCents)).ln().negated().dividedBy(r.plus(1).ln()).toNumber();

  let balance = balanceCents as number;
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const balances: Cents[] = [];
  while (balance > 0 && months < MAX_MONTHS) {
    const interest = roundCents(r.times(balance));
    balance += interest;
    totalInterest += interest;
    const pay = Math.min(paymentCents, balance);
    balance -= pay;
    totalPaid += pay;
    months++;
    balances.push(balance as Cents);
  }
  if (balance > 0) return { kind: 'never', monthlyInterestCents: firstInterest };
  return {
    kind: 'paid',
    months,
    totalInterestCents: totalInterest as Cents,
    totalPaidCents: totalPaid as Cents,
    firstMonthInterestCents: firstInterest,
    closedFormMonths,
    balances,
  };
}

/* ---------- §4.1 Compound interest ---------- */
export interface FutureValueInput {
  presentValueCents: Cents;
  annualRate: number; // nominal annual rate, compounded `periodsPerYear` times
  periodsPerYear: number;
  years: number;
  contributionCents: Cents; // per period
  timing?: 'end' | 'start';
}

/** Future value with periodic contributions (Investor.gov convention). docs/03 §4.1 */
export function futureValue(input: FutureValueInput): Cents {
  const { presentValueCents, annualRate, periodsPerYear: m, years, contributionCents, timing = 'end' } = input;
  assertAmount(presentValueCents, 'starting amount');
  assertAmount(contributionCents, 'contribution');
  assertRate(annualRate, 'rate');
  if (!(m > 0) || !(years >= 0)) throw new RangeError('Invalid period');
  const N = new Decimal(m).times(years);
  const PV = new Decimal(presentValueCents);
  const C = new Decimal(contributionCents);
  if (annualRate === 0) return roundCents(PV.plus(C.times(N)));
  const i = new Decimal(annualRate).dividedBy(m);
  const growth = i.plus(1).pow(N);
  let contrib = C.times(growth.minus(1).dividedBy(i));
  if (timing === 'start') contrib = contrib.times(i.plus(1));
  return roundCents(PV.times(growth).plus(contrib));
}

/** Year-by-year balances for charts (end-of-period contributions). docs/03 §4.1 */
export function growthSeries(input: Omit<FutureValueInput, 'years'>, years: number): { year: number; valueCents: Cents; contributedCents: Cents }[] {
  const out = [];
  for (let y = 0; y <= years; y++) {
    out.push({
      year: y,
      valueCents: futureValue({ ...input, years: y }),
      contributedCents: (input.presentValueCents + input.contributionCents * input.periodsPerYear * y) as Cents,
    });
  }
  return out;
}

/** Deflate a nominal future value to today's dollars: FV / (1 + inflation)^years. docs/03 §2.7, §4.1 */
export function inflationAdjustedValue(nominalCents: Cents, inflation: number, years: number): Cents {
  assertRate(inflation, 'inflation');
  return roundCents(new Decimal(nominalCents).dividedBy(new Decimal(1).plus(inflation).pow(years)));
}

/** Monthly interest on a balance at a nominal APR, rounded to cents. docs/03 §4.3 */
export function monthlyInterest(balanceCents: Cents, apr: number): Cents {
  return roundCents(new Decimal(apr).dividedBy(12).times(balanceCents));
}

/** Inflation-adjusted rate. docs/03 §2.7 */
export function realRate(nominal: number, inflation: number): number {
  return new Decimal(1).plus(nominal).dividedBy(new Decimal(1).plus(inflation)).minus(1).toNumber();
}

/* ---------- §4.4 Savings goal ---------- */
export type GoalTimeResult =
  | { kind: 'reached' }
  | { kind: 'months'; exactMonths: number; months: number }
  | { kind: 'unreachable' };

/** Months to reach a target; `annualRate` is divided by 12 (docs/03 §4.4). Rounded up to whole months. */
export function monthsToGoal(targetCents: Cents, currentCents: Cents, monthlyContributionCents: Cents, annualRate = 0): GoalTimeResult {
  assertAmount(targetCents, 'target');
  assertAmount(currentCents, 'current amount');
  assertAmount(monthlyContributionCents, 'contribution');
  assertRate(annualRate);
  if (currentCents >= targetCents) return { kind: 'reached' };
  const FV = new Decimal(targetCents);
  const PV = new Decimal(currentCents);
  const C = new Decimal(monthlyContributionCents);
  let exact: number;
  if (annualRate === 0) {
    if (monthlyContributionCents === 0) return { kind: 'unreachable' };
    exact = FV.minus(PV).dividedBy(C).toNumber();
  } else {
    const i = new Decimal(annualRate).dividedBy(12);
    const denom = PV.times(i).plus(C);
    if (denom.isZero()) return { kind: 'unreachable' };
    exact = FV.times(i).plus(C).dividedBy(denom).ln().dividedBy(i.plus(1).ln()).toNumber();
  }
  if (!Number.isFinite(exact) || exact > MAX_MONTHS) return { kind: 'unreachable' };
  return { kind: 'months', exactMonths: exact, months: Math.ceil(exact - 1e-9) };
}

/** Monthly contribution needed to reach a target in `months`. docs/03 §4.4 */
export function requiredContribution(targetCents: Cents, currentCents: Cents, months: number, annualRate = 0): Cents {
  assertRate(annualRate);
  if (!Number.isInteger(months) || months < 1) throw new RangeError('Months must be at least 1');
  const FV = new Decimal(targetCents);
  const PV = new Decimal(currentCents);
  if (currentCents >= targetCents) return 0 as Cents;
  if (annualRate === 0) return roundCents(Decimal.max(0, FV.minus(PV).dividedBy(months)).toNumber());
  const i = new Decimal(annualRate).dividedBy(12);
  const g = i.plus(1).pow(months);
  const c = FV.minus(PV.times(g)).times(i).dividedBy(g.minus(1));
  return roundCents(Decimal.max(0, c));
}

/* ---------- §4.5 Emergency fund ---------- */
export interface EmergencyFundResult {
  targetCents: Cents;
  gapCents: Cents;
  coverageMonths: number;
  monthsToTarget: number | null; // null when no monthly saving
}
/** Emergency fund target and gap. docs/03 §4.5 */
export function emergencyFund(essentialMonthlyCents: Cents, liquidSavingsCents: Cents, targetMonths: number, monthlySavingCents: Cents): EmergencyFundResult {
  const target = roundCents(new Decimal(essentialMonthlyCents).times(targetMonths));
  const gap = Math.max(0, target - liquidSavingsCents) as Cents;
  const coverage = essentialMonthlyCents > 0 ? liquidSavingsCents / essentialMonthlyCents : 0;
  const monthsToTarget = gap === 0 ? 0 : monthlySavingCents > 0 ? Math.ceil(gap / monthlySavingCents) : null;
  return { targetCents: target, gapCents: gap, coverageMonths: coverage, monthsToTarget };
}
