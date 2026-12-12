import { describe, expect, it } from 'vitest';
import { createDemoData } from '../data/demo';
import { buildInsights, findRecurring } from './insights';
import { computeHealth, completeMonths } from '../finance/metrics';
import { answer } from './assistant';

const TODAY = '2026-12-12';
const data = createDemoData(TODAY);

describe('demo data + insights', () => {
  it('uses 3 complete months before the current month', () => {
    expect(completeMonths(data.transactions, '2026-12')).toEqual(['2026-09', '2026-10', '2026-11']);
  });
  it('produces a full (5 of 5) health score', () => {
    const { health } = computeHealth(data, '2026-12');
    expect(health.kind).toBe('score');
    if (health.kind === 'score') {
      expect(health.available).toBe(5);
      expect(health.score).toBeGreaterThan(0);
      expect(health.score).toBeLessThanOrEqual(100);
    }
  });
  it('triggers the expected rules for the demo household', () => {
    const ids = buildInsights(data, '2026-12').map((i) => i.id);
    expect(ids).toContain('emergency-gap');
    expect(ids).toContain('high-apr-d1');
    expect(ids).toContain('subscriptions');
    expect(ids.some((i) => i.startsWith('spike-'))).toBe(true);
  });
  it('flags negative cash flow when the last complete month is in deficit', () => {
    const extra = { id: 'x', date: '2026-11-28', description: 'Emergency vet bill', categoryId: 'other', type: 'expense' as const, amountCents: 100000 as never };
    const ids = buildInsights({ ...data, transactions: [extra, ...data.transactions] }, '2026-12').map((i) => i.id);
    expect(ids).toContain('negative-cash-flow');
    expect(buildInsights(data, '2026-12').map((i) => i.id)).not.toContain('negative-cash-flow');
  });
  it('detects the 4 fixed subscriptions', () => {
    const rec = findRecurring(data.transactions, ['2026-09', '2026-10', '2026-11']).filter((r) => r.categoryId === 'subscriptions');
    expect(rec).toHaveLength(4);
  });
  it('no insights rule fires on empty data', () => {
    const empty = { ...data, transactions: [], debts: [], goals: [] };
    expect(buildInsights(empty, '2026-12')).toEqual([]);
  });
});

describe('rule-based assistant', () => {
  it('answers score questions with the engine score', () => {
    const { health } = computeHealth(data, '2026-12');
    const a = answer('What is my health score?', data, '2026-12');
    expect(health.kind === 'score' && a.text.includes(String(health.score))).toBe(true);
  });
  it('falls back politely for unknown questions', () => {
    const a = answer('Which stock should I buy?', data, '2026-12');
    expect(a.intent).toBe('no-advice');
  });
  it('unknown question → fallback with suggestions', () => {
    expect(answer('blorp', data, '2026-12').intent).toBe('fallback');
  });
});
