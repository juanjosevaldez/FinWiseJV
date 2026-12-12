import { useMemo } from 'react';
import { Info } from 'lucide-react';
import { useStore } from '../../app/store';
import { href } from '../../app/router';
import { Card, Disclaimer, PageHeader, ProgressBar } from '../../components/ui';
import { ScoreRing } from '../../components/ScoreRing';
import { computeHealth } from '../../lib/finance/metrics';
import type { ScoreComponent } from '../../lib/finance/healthScore';
import { formatMoney, formatPercent } from '../../lib/finance/money';

function metricText(c: ScoreComponent): string {
  if (c.metric === null) return 'Not enough data';
  switch (c.id) {
    case 'savingsRate': return `${formatPercent(c.metric)} of take-home pay saved · full points at 20%`;
    case 'debtBurden': return `${formatPercent(c.metric)} of ${c.note ? 'take-home' : 'gross'} income goes to debt payments · full points at 15% or less`;
    case 'emergency': return `${c.metric.toFixed(1)} months of essentials covered · full points at 6 months`;
    case 'budget': return `${formatPercent(c.metric, 'en-US', 0)} of budget categories within limit last month`;
    case 'cashFlow': return `Positive cash flow in ${Math.round(c.metric * 3)} of the last 3 months`;
  }
}
const LESSON: Record<ScoreComponent['id'], string> = { savingsRate: '/learn/budgeting', debtBurden: '/learn/debt', emergency: '/learn/emergency-fund', budget: '/budget', cashFlow: '/transactions' };

export default function ScoreScreen() {
  const { data, currentMonth } = useStore();
  const { health, overview } = useMemo(() => computeHealth(data, currentMonth), [data, currentMonth]);

  return (
    <div>
      <PageHeader back={{ label: 'Home', to: '/home' }} title="Financial health score" subtitle="How FinWise sums up your money habits — from 0 to 100." />
      {health.kind === 'score' ? (
        <>
          <Card className="mb-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative">
              <ScoreRing score={health.score} size={150} stroke={12} />
              <span className="absolute inset-0 grid place-items-center text-center">
                <span><span className="block text-[44px] font-bold leading-none tabular">{health.score}</span><span className="caption">out of 100</span></span>
              </span>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-2xl font-bold text-brand-800 dark:text-brand-400">{health.band}</p>
              <p className="muted mt-1 text-[15px]">Based on your last {overview.months.length} complete month{overview.months.length === 1 ? '' : 's'} of data{health.partial ? ` · partial score (${health.available} of 5 indicators)` : ''}.</p>
              <p className="caption mt-2">Bands: 0–39 Needs attention · 40–59 Building · 60–79 Good · 80–100 Strong</p>
            </div>
          </Card>
          <Card className="!p-2">
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {health.components.map((c) => (
                <li key={c.id} className="px-3 py-4">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <h2 className="font-semibold">{c.label}</h2>
                    <span className="tabular text-[15px] font-semibold">{c.available ? `${c.points.toFixed(1)} / ${c.weight}` : '—'}</span>
                  </div>
                  <p className="caption mb-2">{metricText(c)}{c.note ? ` (${c.note.toLowerCase()})` : ''}</p>
                  <ProgressBar value={c.available ? c.points / c.weight : 0} label={`${c.label}: ${c.points.toFixed(1)} of ${c.weight} points`} />
                  <a href={href(LESSON[c.id])} className="mt-2 inline-block text-sm font-semibold text-brand-800 dark:text-brand-400">How to improve →</a>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : (
        <Card><p className="text-[15px]">Add at least one complete month of transactions (and income, budgets or savings) to see your score.</p></Card>
      )}
      <Card className="mt-5 flex gap-3 bg-brand-50 dark:bg-night-800">
        <Info className="mt-0.5 shrink-0 text-brand-800 dark:text-brand-400" size={20} aria-hidden />
        <div className="text-[15px]">
          <p className="font-semibold">This is not a credit score.</p>
          <p className="muted mt-1">The FinWise score is an educational indicator calculated only from the data in this browser. It is not a consumer report, isn’t shared with anyone and isn’t used for lending. Weights: savings rate 25, debt-to-income 25, emergency fund 25, budget adherence 15, cash-flow stability 10.</p>
          <p className="caption mt-2">Inputs used: take-home income {formatMoney(overview.avgIncomeCents)}/mo, spending {formatMoney(overview.avgExpensesCents)}/mo, debt payments {formatMoney(overview.debtPaymentsCents)}/mo, gross income {data.profile.grossMonthlyIncomeCents > 0 ? `${formatMoney(data.profile.grossMonthlyIncomeCents)}/mo` : 'not set'}, emergency savings {overview.emergencyCents === null ? 'not set' : formatMoney(overview.emergencyCents)} (part of your {formatMoney(overview.balanceCents)} balance, not added to it).{overview.plannedIncomeMonths > 0 ? ` For ${overview.plannedIncomeMonths} month${overview.plannedIncomeMonths === 1 ? '' : 's'} with no income recorded, the monthly income from your profile is used instead (never added to recorded income).` : ''}</p>
        </div>
      </Card>
      <Disclaimer />
    </div>
  );
}
