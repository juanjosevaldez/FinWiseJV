import { Suspense, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Calculator, GraduationCap, Sparkles, Wallet, CreditCard, CheckCircle2, Circle, FlaskConical } from 'lucide-react';
import { useStore } from '../../app/store';
import { href, navigate } from '../../app/router';
import { Card, Money, MonthPicker, SeverityIcon, Disclaimer, Sheet } from '../../components/ui';
import { ChartFigure } from '../../components/ChartFigure';
import { IncomeExpenseChart } from '../../components/lazyCharts';
import { ScoreRing } from '../../components/ScoreRing';
import { TxRow } from '../../components/TxRow';
import { computeHealth, monthSummary, trend } from '../../lib/finance/metrics';
import { buildInsights } from '../../lib/insights/insights';
import { category } from '../../lib/data/categories';
import { addMonths, monthLabel } from '../../lib/data/dates';
import { formatMoney, formatPercent } from '../../lib/finance/money';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function GettingStarted() {
  const { data } = useStore();
  const p = data.profile;
  const steps = [
    { done: !!p.name || p.startingBalanceCents > 0 || p.monthlyIncomeCents > 0, label: 'Add your name, balance and income', to: '/settings/profile' },
    { done: data.transactions.length > 0, label: 'Add your first transaction', to: '/transactions' },
    { done: Object.keys(data.budgets).length > 0, label: 'Set a monthly budget', to: '/budget' },
    { done: data.goals.length > 0, label: 'Create a savings goal', to: '/goals' },
  ];
  const left = steps.filter((x) => !x.done).length;
  return (
    <Card aria-labelledby="gs">
      <h2 id="gs" className="section-title">Get started</h2>
      <p className="caption mt-0.5">{left} of {steps.length} steps left. Use approximate numbers — never account numbers or passwords.</p>
      <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/5">
        {steps.map((x) => (
          <li key={x.to}>
            <a href={href(x.to)} className="flex min-h-[48px] items-center gap-3 py-2 text-[15px]">
              {x.done
                ? <CheckCircle2 size={22} className="shrink-0 text-brand-800 dark:text-brand-400" aria-hidden />
                : <Circle size={22} className="shrink-0 text-ink-500" aria-hidden />}
              <span className={`flex-1 ${x.done ? 'muted line-through' : 'font-medium'}`}>{x.label}<span className="sr-only">{x.done ? ' (done)' : ''}</span></span>
              <ChevronRight size={18} className="text-ink-500" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DemoBanner() {
  const { startEmpty } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      <FlaskConical size={22} className="shrink-0 text-brand-800 dark:text-brand-400" aria-hidden />
      <p className="min-w-0 flex-1 text-[15px]"><span className="font-semibold">You're exploring fictional demo data.</span> <span className="muted">Start your own profile whenever you're ready.</span></p>
      <button type="button" className="btn-secondary" onClick={() => setOpen(true)}>Start my own</button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Start with an empty profile?"
        footer={<><button type="button" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Cancel</button><button type="button" className="btn-primary flex-1" onClick={() => {
          startEmpty(); setOpen(false); navigate('/settings/profile');
        }}>Start fresh</button></>}>
        <p className="muted text-[15px]">This clears the demo transactions, budgets, goals and debts in this browser so you can enter your own. You can bring the demo back from Settings at any time.</p>
      </Sheet>
    </div>
  );
}

export default function HomeScreen() {
  const { data, currentMonth } = useStore();
  const [month, setMonth] = useState(currentMonth);
  const s = useMemo(() => monthSummary(data.transactions, month), [data.transactions, month]);
  const { health, overview } = useMemo(() => computeHealth(data, currentMonth), [data, currentMonth]);
  const insights = useMemo(() => buildInsights(data, currentMonth, 3), [data, currentMonth]);
  const t = useMemo(() => trend(data.transactions, month, 4), [data.transactions, month]);
  const isCurrent = month === currentMonth;
  const recent = data.transactions.filter((x) => x.date.startsWith(month)).slice(0, 5);
  const topCats = s.byCategory.slice(0, 6);
  const maxCat = topCats[0]?.cents ?? 1;

  const chartData = t.map((m) => ({ label: monthLabel(m.month, 'en-US', 'short'), a: m.incomeCents / 100, b: m.expensesCents / 100 }));
  const best = t.some((m) => m.incomeCents > 0 || m.expensesCents > 0) ? [...t].sort((a, b) => b.netCents - a.netCents)[0] : undefined;
  const firstName = data.profile.name.trim().split(' ')[0];
  const planned = data.profile.monthlyIncomeCents;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="muted text-[15px]">{greeting()}{firstName ? ',' : ''}</p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">{firstName ? `${firstName} 👋` : 'Welcome to FinWise 👋'}</h1>
        </div>
        <MonthPicker month={month} onChange={setMonth} min={addMonths(currentMonth, -3)} max={currentMonth} />
      </div>

      {data.mode === 'demo' && <DemoBanner />}
      {data.mode === 'personal' && data.transactions.length === 0 && <GettingStarted />}

      {/* Hero balance */}
      <section aria-labelledby="bal" className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-900 via-[#115E35] to-[#0B3D22] p-6 text-white shadow-card">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" aria-hidden />
        <h2 id="bal" className="text-[15px] font-medium text-white/80">Net balance · {isCurrent ? `${monthLabel(month)} so far` : monthLabel(month)}</h2>
        <p className="mt-1 text-[40px] font-bold leading-none tracking-tight sm:text-[48px]">
          <Money cents={s.netCents} signed />
        </p>
        <p className="mt-2 text-sm text-white/80">
          {s.savingsRate === null ? (planned > 0 ? `No income recorded yet · you expect about ${formatMoney(planned, { noCents: true })} a month` : 'No income recorded yet') : s.netCents >= 0 ? `You kept ${formatPercent(s.savingsRate)} of your income` : `Spending is ahead of income${isCurrent ? ' — more paychecks are on the way' : ''}`}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-3.5">
            <p className="flex items-center gap-1.5 text-[13px] text-white/80"><ArrowDownLeft size={15} aria-hidden /> Income</p>
            <p className="mt-0.5 text-xl font-semibold"><Money cents={s.incomeCents} /></p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5">
            <p className="flex items-center gap-1.5 text-[13px] text-white/80"><ArrowUpRight size={15} aria-hidden /> Expenses</p>
            <p className="mt-0.5 text-xl font-semibold"><Money cents={s.expensesCents} /></p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Health score */}
        <a href={href('/score')} className="card group flex items-center gap-5 p-5 transition-shadow hover:shadow-lg">
          {health.kind === 'score' ? (
            <>
              <div className="relative">
                <ScoreRing score={health.score} size={96} />
                <span className="absolute inset-0 grid place-items-center text-2xl font-bold tabular">{health.score}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="section-title">Financial health</h2>
                <p className="text-[15px] font-semibold text-brand-800 dark:text-brand-400">{health.band}</p>
                <p className="caption mt-1">Educational indicator · not a credit score</p>
              </div>
            </>
          ) : (
            <div className="flex-1">
              <h2 className="section-title">Financial health</h2>
              <p className="muted text-[15px]">Add a complete month of data to see your score.</p>
            </div>
          )}
          <ChevronRight className="text-ink-500 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </a>

        {/* Savings & debt */}
        <div className="grid grid-cols-2 gap-3">
          <a href={href('/settings/profile')} className="card p-4 transition-shadow hover:shadow-lg">
            <Wallet className="text-brand-800 dark:text-brand-400" size={22} aria-hidden />
            <p className="caption mt-2">Balance</p>
            <p className="text-xl font-semibold"><Money cents={overview.balanceCents} noCents /></p>
            <p className="caption">{overview.emergencyMonths !== null ? `${overview.emergencyMonths.toFixed(1)} months of essentials set aside` : 'Checking + savings'}</p>
          </a>
          <a href={href('/tools/debt')} className="card p-4 transition-shadow hover:shadow-lg">
            <CreditCard className="text-brand-800 dark:text-brand-400" size={22} aria-hidden />
            <p className="caption mt-2">Debt</p>
            <p className="text-xl font-semibold"><Money cents={overview.totalDebtCents} noCents /></p>
            <p className="caption">{formatMoney(overview.debtPaymentsCents, { noCents: true })}/mo in payments</p>
          </a>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <ChartFigure
            title="Income vs. expenses"
            summary={best ? `Last 4 months. Best month: ${monthLabel(best.month, 'en-US', 'short')} with ${formatMoney(best.netCents)} left over.` : 'Last 4 months.'}
            table={{ caption: 'Income and expenses by month', headers: ['Month', 'Income', 'Expenses', 'Net'], rows: t.map((m) => [monthLabel(m.month), formatMoney(m.incomeCents), formatMoney(m.expensesCents), formatMoney(m.netCents)]) }}
          >
            <Suspense fallback={<div className="h-[220px]" />}>
              <IncomeExpenseChart data={chartData} />
            </Suspense>
          </ChartFigure>
        </Card>

        <Card>
          <h2 className="section-title">Where your money went</h2>
          <p className="caption mt-0.5">
            {topCats[0] ? `${category(topCats[0].categoryId).name} was your largest expense at ${formatMoney(topCats[0].cents)} (${formatPercent(topCats[0].share, 'en-US', 0)}).` : 'No expenses this month yet.'}
          </p>
          <ul className="mt-4 space-y-3.5">
            {topCats.map((c) => {
              const cat = category(c.categoryId);
              return (
                <li key={c.categoryId}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-[15px]">
                    <span className="flex items-center gap-2"><span aria-hidden>{cat.emoji}</span>{cat.name}</span>
                    <span className="tabular font-semibold">{formatMoney(c.cents)} <span className="caption font-normal">· {formatPercent(c.share, 'en-US', 0)}</span></span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" aria-hidden>
                    <div className="h-full rounded-full bg-brand-800 dark:bg-brand-400" style={{ width: `${(c.cents / maxCat) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title flex items-center gap-2"><Sparkles size={18} className="text-brand-800 dark:text-brand-400" aria-hidden /> Smart insights</h2>
          <a href={href('/assistant')} className="text-[15px] font-medium text-brand-800 dark:text-brand-400">See all</a>
        </div>
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {insights.map((i) => (
            <li key={i.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <SeverityIcon severity={i.severity} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold">{i.title}</p>
                <p className="muted text-sm">{i.body}</p>
                {i.action && <a href={href(i.action.route)} className="mt-1 inline-block text-sm font-semibold text-brand-800 dark:text-brand-400">{i.action.label} →</a>}
              </div>
            </li>
          ))}
          {!insights.length && <li className="muted py-2 text-[15px]">{data.transactions.length ? 'No insights right now — everything looks steady.' : 'Add a few transactions and personalized insights will appear here.'}</li>}
        </ul>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <a href={href('/tools')} className="card flex items-center gap-3 p-4 transition-shadow hover:shadow-lg">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-900 dark:bg-night-800 dark:text-brand-400"><Calculator size={22} aria-hidden /></span>
          <span><span className="block font-semibold">Calculators</span><span className="caption">Loans, debt, growth</span></span>
        </a>
        <a href={href('/learn')} className="card flex items-center gap-3 p-4 transition-shadow hover:shadow-lg">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-900 dark:bg-night-800 dark:text-brand-400"><GraduationCap size={22} aria-hidden /></span>
          <span><span className="block font-semibold">Learn</span><span className="caption">5-minute lessons</span></span>
        </a>
      </div>

      <Card>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="section-title">Recent activity</h2>
          <a href={href('/transactions')} className="text-[15px] font-medium text-brand-800 dark:text-brand-400">See all</a>
        </div>
        <div className="-mx-2">
          {recent.map((tx) => <TxRow key={tx.id} tx={tx} showDate />)}
          {!recent.length && <p className="muted px-2 py-3 text-[15px]">No transactions this month.</p>}
        </div>
      </Card>
      <Disclaimer />
    </div>
  );
}
