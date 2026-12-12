/** Date helpers on ISO strings. Pure; "today" is always passed in. */
export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}
export function addMonths(mk: string, delta: number): string {
  const [y, m] = mk.split('-').map(Number) as [number, number];
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}
export function monthLabel(mk: string, locale = 'en-US', style: 'long' | 'short' = 'long'): string {
  const [y, m] = mk.split('-').map(Number) as [number, number];
  return new Intl.DateTimeFormat(locale, { month: style, year: style === 'long' ? 'numeric' : undefined, timeZone: 'UTC' }).format(Date.UTC(y, m - 1, 1));
}
export function dayLabel(iso: string, locale = 'en-US'): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d));
}
export function localToday(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
/** Last calendar day of a month key, e.g. '2026-11' → '2026-11-30'. */
export function lastDayOfMonth(mk: string): string {
  const [y, m] = mk.split('-').map(Number) as [number, number];
  return `${mk}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
}
export function addMonthsLabel(fromMonth: string, months: number, locale = 'en-US'): string {
  return monthLabel(addMonths(fromMonth, months), locale, 'long');
}
