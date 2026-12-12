import Decimal from 'decimal.js';

/** Money in integer minor units (cents). docs/03 §1. */
export type Cents = number & { readonly __brand: 'Cents' };

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_LOCALE = 'en-US';

/** Round a Decimal amount of cents half-up to an integer number of cents (docs/03 §1). */
export function roundCents(value: Decimal.Value): Cents {
  return new Decimal(value).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber() as Cents;
}

export function cents(n: number): Cents {
  if (!Number.isFinite(n)) throw new RangeError('Amount must be a finite number');
  return Math.round(n) as Cents;
}

/** Convert a user-typed major-unit amount ("1,234.56") into cents. Returns null when invalid. */
export function parseMoneyInput(input: string): Cents | null {
  const cleaned = input.replace(/[\s,$]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  return roundCents(new Decimal(cleaned).times(100));
}

export function centsToMajor(value: Cents): number {
  return new Decimal(value).dividedBy(100).toNumber();
}

export function majorToCents(value: number): Cents {
  return roundCents(new Decimal(value).times(100));
}

export function formatMoney(
  value: Cents,
  opts: { currency?: string; locale?: string; compact?: boolean; noCents?: boolean } = {},
): string {
  const { currency = DEFAULT_CURRENCY, locale = DEFAULT_LOCALE, compact = false, noCents = false } = opts;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact || noCents ? 0 : 2,
    maximumFractionDigits: compact ? 1 : noCents ? 0 : 2,
  }).format(centsToMajor(value));
}

/** Percent with one decimal (finance-math skill: "one decimal for percentages"). */
export function formatPercent(ratio: number, locale = DEFAULT_LOCALE, digits = 1): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(ratio);
}
