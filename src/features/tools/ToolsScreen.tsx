import { Suspense, useMemo, useState } from 'react';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { newId, useStore } from '../../app/store';
import { href } from '../../app/router';
import { Card, Disclaimer, PageHeader, Segmented } from '../../components/ui';
import { ChartFigure } from '../../components/ChartFigure';
import { GrowthChart, TwoLineChart } from '../../components/lazyCharts';
import { cardPayoff, emergencyFund, futureValue, growthSeries, loanSchedule, monthsToGoal, realRate, requiredContribution } from '../../lib/finance/calculators';
import { debtPlan, type Strategy } from '../../lib/finance/debtPlan';
import { addMonthsLabel } from '../../lib/data/dates';
import { overview } from '../../lib/finance/metrics';
import { centsToMajor, formatMoney, majorToCents, type Cents } from '../../lib/finance/money';
import type { Debt } from '../../lib/data/types';

const TOOLS = [
  { id: 'debt', emoji: '🏔️', title: 'Debt payoff planner', desc: 'Snowball vs. avalanche with your demo debts' },
  { id: 'loan', emoji: '🚗', title: 'Loan payment', desc: 'Monthly payment and total interest' },
  { id: 'card', emoji: '💳', title: 'Credit card payoff', desc: 'How long a fixed payment takes' },
  { id: 'growth', emoji: '🌱', title: 'Compound growth', desc: 'See how regular saving grows' },
  { id: 'goal', emoji: '🎯', title: 'Savings goal', desc: 'Time to goal or monthly amount needed' },
  { id: 'emergency', emoji: '🛟', title: 'Emergency fund', desc: 'Your safety cushion target' },
] as const;

/* ---------- inputs ---------- */
function Num({ id, label, value, onChange, prefix, suffix, hint, min = 0, max }: { id: string; label: string; value: string; onChange: (v: string) => void; prefix?: string; suffix?: string; hint?: string; min?: number; max?: number }) {
  const n = Number(value);
  const invalid = value.trim() === '' || !Number.isFinite(n) || n < min || (max !== undefined && n > max);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500 dark:text-slate-400" aria-hidden>{prefix}</span>}
        <input id={id} inputMode="decimal" className={`input tabular ${prefix ? 'pl-7' : ''} ${suffix ? 'pr-16' : ''}`} value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ''))} aria-invalid={invalid || undefined} aria-describedby={`${id}-h`} />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-500 dark:text-slate-400" aria-hidden>{suffix}</span>}
      </div>
      <p id={`${id}-h`} className={`mt-1 text-[13px] ${invalid ? 'font-medium text-danger-700 dark:text-danger-400' : 'caption'}`}>
        {invalid ? `Enter a number${max !== undefined ? ` from ${min} to ${max}` : ''}.` : hint ?? ' '}
      </p>
    </div>
  );
}
const num = (v: string, min = 0, max = Infinity) => { const n = Number(v); return v.trim() !== '' && Number.isFinite(n) && n >= min && n <= max ? n : null; };
const toC = (n: number) => majorToCents(n);

function Result({ items }: { items: { label: string; value: string; big?: boolean }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-brand-50 p-4 dark:bg-night-800" aria-live="polite">
      {items.map((i) => (
        <div key={i.label} className={i.big ? 'col-span-2' : ''}>
          <p className="text-[13px] text-brand-900/80 dark:text-slate-300">{i.label}</p>
          <p className={`tabular font-bold text-brand-900 dark:text-white ${i.big ? 'text-[32px] leading-tight' : 'text-lg'}`}>{i.value}</p>
        </div>
      ))}
    </div>
  );
}
function Note({ children }: { children: React.ReactNode }) {
  return <p className="caption mt-4 rounded-xl border border-slate-200 p-3 dark:border-white/10">{children}</p>;
}
function Warn({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="rounded-2xl bg-red-50 p-4 text-[15px] font-medium text-danger-700 dark:bg-red-500/10 dark:text-danger-400">{children}</p>;
}

/* ---------- calculators ---------- */
function LoanCalc() {
  const [p, setP] = useState('20000');
  const [apr, setApr] = useState('6');
  const [n, setN] = useState('60');
  const P = num(p, 0, 10_000_000), A = num(apr, 0, 100), N = num(n, 1, 600);
  const r = P !== null && A !== null && N !== null && Number.isInteger(N) ? loanSchedule(toC(P), A / 100, N) : null;
  return (
    <Card>
      <div className="grid gap-x-3 sm:grid-cols-3">
        <Num id="l-p" label="Loan amount" prefix="$" value={p} onChange={setP} />
        <Num id="l-a" label="APR" suffix="%" value={apr} onChange={setApr} max={100} />
        <Num id="l-n" label="Term" suffix="months" value={n} onChange={setN} min={1} max={600} hint="Whole months, 1–600" />
      </div>
      {r ? <Result items={[{ label: 'Monthly payment', value: formatMoney(r.paymentCents), big: true }, { label: 'Total interest', value: formatMoney(r.totalInterestCents) }, { label: 'Total paid', value: formatMoney(r.totalPaidCents) }]} /> : <Warn>Check the highlighted fields.</Warn>}
      {r && r.schedule.length > 0 && (
        <details className="mt-4">
          <summary className="min-h-[44px] cursor-pointer py-2 text-[15px] font-semibold text-brand-800 dark:text-brand-400">Show amortization schedule</summary>
          <div className="max-h-72 overflow-auto">
            <table className="tabular w-full text-right text-sm">
              <caption className="sr-only">Amortization schedule</caption>
              <thead className="sticky top-0 bg-white dark:bg-night-900"><tr><th scope="col" className="py-1.5 text-left">Month</th><th scope="col">Payment</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Balance</th></tr></thead>
              <tbody>{r.schedule.map((row) => <tr key={row.month} className="border-t border-slate-100 dark:border-white/5"><th scope="row" className="py-1.5 text-left font-normal">{row.month}</th><td>{formatMoney(row.paymentCents)}</td><td>{formatMoney(row.interestCents)}</td><td>{formatMoney(row.principalCents)}</td><td>{formatMoney(row.balanceCents)}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
      <Note>Fixed-rate, fully amortizing loan with monthly payments. Interest is rounded each month the way statements show it.</Note>
    </Card>
  );
}

function CardCalc() {
  const [b, setB] = useState('5000');
  const [apr, setApr] = useState('22');
  const [pay, setPay] = useState('200');
  const B = num(b, 0, 10_000_000), A = num(apr, 0, 100), P = num(pay, 0, 10_000_000);
  const r = B !== null && A !== null && P !== null ? cardPayoff(toC(B), A / 100, toC(P)) : null;
  return (
    <Card>
      <div className="grid gap-x-3 sm:grid-cols-3">
        <Num id="c-b" label="Card balance" prefix="$" value={b} onChange={setB} />
        <Num id="c-a" label="APR" suffix="%" value={apr} onChange={setApr} max={100} />
        <Num id="c-p" label="Monthly payment" prefix="$" value={pay} onChange={setPay} />
      </div>
      {!r ? <Warn>Check the highlighted fields.</Warn> : r.kind === 'never' ? (
        <Warn>This payment does not cover the monthly interest of about {formatMoney(r.monthlyInterestCents)}. The balance would never go down — try a higher payment.</Warn>
      ) : (
        <Result items={[{ label: 'Debt-free in', value: `${r.months} months`, big: true }, { label: 'Total interest', value: formatMoney(r.totalInterestCents) }, { label: 'Total paid', value: formatMoney(r.totalPaidCents) }]} />
      )}
      <Note>Monthly approximation: card issuers usually charge daily interest on your average daily balance, so real results can differ slightly.</Note>
    </Card>
  );
}

function GrowthCalc() {
  const [pv, setPv] = useState('10000');
  const [c, setC] = useState('200');
  const [rate, setRate] = useState('7');
  const [yrs, setYrs] = useState('10');
  const [infl, setInfl] = useState('2.5');
  const PV = num(pv, 0, 100_000_000), C = num(c, 0, 1_000_000), R = num(rate, 0, 30), Y = num(yrs, 1, 50), I = num(infl, 0, 20);
  const ok = PV !== null && C !== null && R !== null && Y !== null && Number.isInteger(Y);
  const series = useMemo(() => (ok ? growthSeries({ presentValueCents: toC(PV!), annualRate: R! / 100, periodsPerYear: 12, contributionCents: toC(C!) }, Y!) : []), [ok, PV, C, R, Y]);
  const last = series.at(-1);
  const real = ok && I !== null ? futureValue({ presentValueCents: toC(PV!), annualRate: Math.max(0, realRate(R! / 100, I / 100)), periodsPerYear: 12, years: Y!, contributionCents: toC(C!) }) : null;
  return (
    <Card>
      <div className="grid gap-x-3 sm:grid-cols-3">
        <Num id="g-pv" label="Starting amount" prefix="$" value={pv} onChange={setPv} />
        <Num id="g-c" label="Monthly contribution" prefix="$" value={c} onChange={setC} />
        <Num id="g-r" label="Yearly return" suffix="%" value={rate} onChange={setRate} max={30} hint="Not guaranteed" />
        <Num id="g-y" label="Years" value={yrs} onChange={setYrs} min={1} max={50} />
        <Num id="g-i" label="Inflation" suffix="%" value={infl} onChange={setInfl} max={20} />
      </div>
      {last ? (
        <>
          <Result items={[{ label: `Projected value after ${Y} years`, value: formatMoney(last.valueCents), big: true }, { label: 'You contribute', value: formatMoney(last.contributedCents) }, { label: 'Growth', value: formatMoney((last.valueCents - last.contributedCents) as Cents) }, ...(real !== null ? [{ label: "In today's dollars (approx.)", value: formatMoney(real) }] : [])]} />
          <div className="mt-5">
            <ChartFigure title="Growth over time" summary={`Contributions of ${formatMoney(last.contributedCents)} could grow to ${formatMoney(last.valueCents)} at ${R}% a year.`}
              table={{ caption: 'Projected value by year', headers: ['Year', 'Value', 'Contributed'], rows: series.map((s) => [s.year, formatMoney(s.valueCents), formatMoney(s.contributedCents)]) }}>
              <Suspense fallback={<div className="h-[220px]" />}><GrowthChart data={series.map((s) => ({ label: String(s.year), a: centsToMajor(s.valueCents), b: centsToMajor(s.contributedCents) }))} /></Suspense>
            </ChartFigure>
          </div>
        </>
      ) : <Warn>Check the highlighted fields.</Warn>}
      <Note>Monthly compounding, contributions at the end of each month. Investment returns are not guaranteed and can be negative. This is not investment advice.</Note>
    </Card>
  );
}

function GoalCalc() {
  const [mode, setMode] = useState<'time' | 'amount'>('time');
  const [fv, setFv] = useState('6000');
  const [pv, setPv] = useState('1000');
  const [c, setC] = useState('300');
  const [months, setMonths] = useState('12');
  const [rate, setRate] = useState('4');
  const { currentMonth } = useStore();
  const FV = num(fv, 0, 100_000_000), PV = num(pv, 0, 100_000_000), C = num(c, 0, 1_000_000), M = num(months, 1, 600), R = num(rate, 0, 20);
  let result: React.ReactNode = <Warn>Check the highlighted fields.</Warn>;
  if (FV !== null && PV !== null && R !== null) {
    if (mode === 'time' && C !== null) {
      const r = monthsToGoal(toC(FV), toC(PV), toC(C), R / 100);
      result = r.kind === 'reached' ? <Result items={[{ label: 'Result', value: 'Already reached 🎉', big: true }]} /> : r.kind === 'unreachable' ? <Warn>With no monthly saving and no interest, the goal can't be reached. Add a monthly amount.</Warn> :
        <Result items={[{ label: 'Time to goal', value: `${r.months} months`, big: true }, { label: 'Target date', value: addMonthsLabel(currentMonth, r.months) }, { label: 'Exact', value: `${r.exactMonths.toFixed(2)} months` }]} />;
    } else if (mode === 'amount' && M !== null && Number.isInteger(M)) {
      const need = requiredContribution(toC(FV), toC(PV), M, R / 100);
      result = <Result items={[{ label: 'Save each month', value: formatMoney(need), big: true }, { label: 'Target date', value: addMonthsLabel(currentMonth, M) }]} />;
    }
  }
  return (
    <Card>
      <div className="mb-4"><Segmented label="Calculate" value={mode} onChange={setMode} options={[{ value: 'time', label: 'How long?' }, { value: 'amount', label: 'How much per month?' }]} /></div>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Num id="s-fv" label="Goal amount" prefix="$" value={fv} onChange={setFv} />
        <Num id="s-pv" label="Saved so far" prefix="$" value={pv} onChange={setPv} />
        {mode === 'time' ? <Num id="s-c" label="Monthly saving" prefix="$" value={c} onChange={setC} /> : <Num id="s-m" label="Months to goal" value={months} onChange={setMonths} min={1} max={600} />}
        <Num id="s-r" label="Interest per year" suffix="%" value={rate} onChange={setRate} max={20} hint="Savings account rate, divided by 12" />
      </div>
      {result}
      <Note>Months are rounded up to whole months. Interest is treated as the yearly rate divided by 12.</Note>
    </Card>
  );
}

function EmergencyCalc() {
  const { data, currentMonth } = useStore();
  const essential = useMemo(() => overview(data, currentMonth).essentialCents, [data, currentMonth]);
  const [ess, setEss] = useState(essential > 0 ? centsToMajor(essential).toFixed(2) : '3000');
  const [have, setHave] = useState(String(centsToMajor(data.profile.liquidSavingsCents)));
  const [target, setTarget] = useState<'3' | '6'>('6');
  const [save, setSave] = useState('300');
  const E = num(ess, 0, 1_000_000), H = num(have, 0, 100_000_000), S = num(save, 0, 1_000_000);
  const r = E !== null && H !== null && S !== null ? emergencyFund(toC(E), toC(H), Number(target), toC(S)) : null;
  return (
    <Card>
      <div className="mb-4"><Segmented label="Target" value={target} onChange={setTarget} options={[{ value: '3', label: '3 months' }, { value: '6', label: '6 months' }]} /></div>
      <div className="grid gap-x-3 sm:grid-cols-3">
        <Num id="e-e" label="Essential costs / month" prefix="$" value={ess} onChange={setEss} hint="Prefilled from your demo average" />
        <Num id="e-h" label="Savings you have" prefix="$" value={have} onChange={setHave} />
        <Num id="e-s" label="You can save / month" prefix="$" value={save} onChange={setSave} />
      </div>
      {r ? <Result items={[{ label: 'Your target', value: formatMoney(r.targetCents), big: true }, { label: 'Still needed', value: formatMoney(r.gapCents) }, { label: 'Months to target', value: r.monthsToTarget === null ? '—' : r.monthsToTarget === 0 ? 'Done 🎉' : String(r.monthsToTarget) }, { label: 'You cover now', value: `${r.coverageMonths.toFixed(1)} months` }]} /> : <Warn>Check the highlighted fields.</Warn>}
      <Note>Many guides suggest saving 3–6 months of essential expenses in an easy-to-reach account. Start small — even one month helps.</Note>
    </Card>
  );
}

function DebtPlanner() {
  const { data, dispatch, currentMonth } = useStore();
  const minimums = data.debts.reduce((s, d) => s + d.minPaymentCents, 0);
  const [extra, setExtra] = useState('100');
  const [strategy, setStrategy] = useState<Strategy>('avalanche');
  const X = num(extra, 0, 1_000_000);
  const budget = (minimums + (X !== null ? toC(X) : 0)) as Cents;
  const snow = useMemo(() => debtPlan(data.debts, budget, 'snowball'), [data.debts, budget]);
  const aval = useMemo(() => debtPlan(data.debts, budget, 'avalanche'), [data.debts, budget]);
  const chosen = strategy === 'avalanche' ? aval : snow;

  const upd = (d: Debt, k: 'balanceCents' | 'minPaymentCents' | 'apr' | 'name', v: string) => {
    if (k === 'name') return dispatch({ type: 'debt/upsert', debt: { ...d, name: v.slice(0, 30) } });
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) return;
    dispatch({ type: 'debt/upsert', debt: { ...d, [k]: k === 'apr' ? Math.min(n, 100) / 100 : toC(n) } });
  };

  const chart = snow.kind === 'plan' && aval.kind === 'plan' ? Array.from({ length: Math.max(snow.months, aval.months) + 1 }, (_, i) => ({
    label: String(i),
    a: i === 0 ? centsToMajor(data.debts.reduce((s, d) => s + d.balanceCents, 0) as Cents) : centsToMajor(aval.totalBalanceByMonth[i - 1] ?? (0 as Cents)),
    b: i === 0 ? centsToMajor(data.debts.reduce((s, d) => s + d.balanceCents, 0) as Cents) : centsToMajor(snow.totalBalanceByMonth[i - 1] ?? (0 as Cents)),
  })) : [];

  return (
    <div className="space-y-5">
      <Card>
        <h2 className="section-title mb-3">Your demo debts</h2>
        <ul className="space-y-3">
          {data.debts.map((d) => (
            <li key={d.id} className="rounded-2xl border border-slate-200 p-3 dark:border-white/10">
              <div className="mb-2 flex items-center gap-2">
                <input className="input min-h-[40px] flex-1 font-semibold" aria-label="Debt name" value={d.name} onChange={(e) => upd(d, 'name', e.target.value)} />
                <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-danger-700 hover:bg-red-50 dark:text-danger-400 dark:hover:bg-red-500/10" aria-label={`Remove ${d.name}`} onClick={() => dispatch({ type: 'debt/delete', id: d.id })}><Trash2 size={18} aria-hidden /></button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <DebtField id={`${d.id}-b`} label="Balance" prefix="$" initial={centsToMajor(d.balanceCents)} onCommit={(v) => upd(d, 'balanceCents', v)} />
                <DebtField id={`${d.id}-a`} label="APR %" initial={+(d.apr * 100).toFixed(2)} onCommit={(v) => upd(d, 'apr', v)} />
                <DebtField id={`${d.id}-m`} label="Minimum" prefix="$" initial={centsToMajor(d.minPaymentCents)} onCommit={(v) => upd(d, 'minPaymentCents', v)} />
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-secondary mt-3" onClick={() => dispatch({ type: 'debt/upsert', debt: { id: newId('debt'), name: 'New debt', balanceCents: 100000 as Cents, apr: 0.15, minPaymentCents: 3500 as Cents } })}><Plus size={18} aria-hidden /> Add debt</button>
      </Card>

      {data.debts.length > 0 && (
        <Card>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <Num id="d-x" label="Extra payment per month" prefix="$" value={extra} onChange={setExtra} hint={`On top of ${formatMoney(minimums as Cents)} in minimums → ${formatMoney(budget)} a month`} />
            <div>
              <span className="label">Strategy</span>
              <Segmented label="Strategy" value={strategy} onChange={setStrategy} options={[{ value: 'avalanche', label: 'Avalanche' }, { value: 'snowball', label: 'Snowball' }]} />
              <p className="caption mt-1">{strategy === 'avalanche' ? 'Highest APR first — saves the most interest.' : 'Smallest balance first — quick wins keep you motivated.'}</p>
            </div>
          </div>
          {chosen.kind === 'plan' ? (
            <>
              <Result items={[{ label: 'Debt-free in', value: `${chosen.months} months`, big: true }, { label: 'Debt-free by', value: addMonthsLabel(currentMonth, chosen.months) }, { label: 'Total interest', value: formatMoney(chosen.totalInterestCents) }]} />
              {snow.kind === 'plan' && aval.kind === 'plan' && (
                <p className="muted mt-4 text-[15px]">
                  {snow.totalInterestCents - aval.totalInterestCents > 0
                    ? `Avalanche saves about ${formatMoney((snow.totalInterestCents - aval.totalInterestCents) as Cents)} in interest. Snowball pays off its first debt in month ${snow.payoff[0]?.month}. Both work — choose the one you'll stick with.`
                    : 'Both strategies give the same result for these debts — your smallest debt also has the highest APR.'}
                </p>
              )}
              <ol className="mt-4 space-y-2">
                {chosen.payoff.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 text-[15px]"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-900 text-xs font-bold text-white dark:bg-brand-400 dark:text-night-950">{i + 1}</span><span className="flex-1">{p.name}</span><span className="caption tabular">month {p.month}</span></li>
                ))}
              </ol>
              {chart.length > 1 && (
                <div className="mt-5">
                  <ChartFigure title="Total balance over time" summary={`Avalanche: ${aval.kind === 'plan' ? aval.months : '—'} months. Snowball: ${snow.kind === 'plan' ? snow.months : '—'} months.`}
                    table={{ caption: 'Remaining balance by month', headers: ['Month', 'Avalanche', 'Snowball'], rows: chart.filter((_, i) => i % 3 === 0 || i === chart.length - 1).map((p) => [p.label, formatMoney(majorToCents(p.a)), formatMoney(majorToCents(p.b))]) }}>
                    <Suspense fallback={<div className="h-[220px]" />}><TwoLineChart data={chart} aName="Avalanche" bName="Snowball" xLabel="Month" /></Suspense>
                  </ChartFigure>
                </div>
              )}
            </>
          ) : chosen.code === 'BUDGET_BELOW_MINIMUMS' ? <Warn>Your monthly budget must at least cover the minimum payments.</Warn> : <Warn>These debts can't be paid off within 50 years at this budget. Try a larger extra payment.</Warn>}
          <Note>Each month: interest is added, minimums are paid, and the extra goes to the target debt. When a debt is paid off, its minimum rolls into the next one.</Note>
        </Card>
      )}
    </div>
  );
}

function DebtField({ id, label, prefix, initial, onCommit }: { id: string; label: string; prefix?: string; initial: number; onCommit: (v: string) => void }) {
  const [v, setV] = useState(String(initial));
  return (
    <div>
      <label htmlFor={id} className="caption mb-1 block font-medium">{label}</label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500" aria-hidden>{prefix}</span>}
        <input id={id} inputMode="decimal" className={`input tabular min-h-[40px] text-[15px] ${prefix ? 'pl-6' : ''}`} value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ''))} onBlur={() => onCommit(v)} onKeyDown={(e) => e.key === 'Enter' && onCommit(v)} />
      </div>
    </div>
  );
}

const SCREENS: Record<string, () => JSX.Element> = { loan: LoanCalc, card: CardCalc, growth: GrowthCalc, goal: GoalCalc, emergency: EmergencyCalc, debt: DebtPlanner };

export default function ToolsScreen({ path }: { path: string }) {
  const id = path.split('/')[2];
  const tool = TOOLS.find((t) => t.id === id);
  if (tool) {
    const Screen = SCREENS[tool.id]!;
    return (
      <div>
        <PageHeader back={{ label: 'Tools', to: '/tools' }} title={tool.title} subtitle={tool.desc} />
        <Screen />
        <Disclaimer>Results are estimates for learning purposes, calculated with FinWise's tested formulas. They are not financial advice.</Disclaimer>
      </div>
    );
  }
  return (
    <div>
      <PageHeader title="Tools" subtitle="Calculators that explain the math in plain language." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.id}>
            <a href={href(`/tools/${t.id}`)} className="card flex items-center gap-4 p-4 transition-shadow hover:shadow-lg">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl dark:bg-night-800" aria-hidden>{t.emoji}</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{t.title}</span><span className="caption">{t.desc}</span></span>
              <ChevronRight className="text-ink-500" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <a href={href('/score')} className="card mt-3 flex items-center gap-4 p-4 transition-shadow hover:shadow-lg">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl dark:bg-night-800" aria-hidden>💚</span>
        <span className="min-w-0 flex-1"><span className="block font-semibold">Financial health score</span><span className="caption">How your score is calculated</span></span>
        <ChevronRight className="text-ink-500" aria-hidden />
      </a>
      <Disclaimer />
    </div>
  );
}
