import { useMemo, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { useStore } from '../../app/store';
import { href } from '../../app/router';
import { Card, Disclaimer, Field, Money, MoneyInput, MonthPicker, PageHeader, ProgressBar, Sheet, StatusText } from '../../components/ui';
import { useToast } from '../../components/toast';
import { budgetLines, budgetTotals, unbudgetedIncome, type BudgetLine } from '../../lib/finance/metrics';
import { category, EXPENSE_CATEGORIES } from '../../lib/data/categories';
import { addMonths, monthLabel } from '../../lib/data/dates';
import { centsToMajor, formatMoney, formatPercent, parseMoneyInput, type Cents } from '../../lib/finance/money';

export default function BudgetScreen() {
  const { data, dispatch, currentMonth } = useStore();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth);
  const [editId, setEditId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [err, setErr] = useState('');
  const [pickCat, setPickCat] = useState('');

  const lines = useMemo(() => budgetLines(data, month), [data, month]);
  const totals = budgetTotals(lines);
  const unbudgeted = EXPENSE_CATEGORIES.filter((c) => !data.budgets[c.id]);
  const overallU = totals.limitCents ? totals.spentCents / totals.limitCents : 0;
  const sorted = [...lines].sort((a, b) => b.utilization - a.utilization);
  const left = unbudgetedIncome(data);
  const income = data.profile.monthlyIncomeCents;

  const open = (id: string) => {
    setEditId(id);
    setAmount(data.budgets[id] ? centsToMajor(data.budgets[id]!).toFixed(2) : '');
    setErr('');
  };
  const save = () => {
    const c = parseMoneyInput(amount);
    if (c === null || c <= 0) return setErr('Enter a monthly limit greater than 0.');
    dispatch({ type: 'budget/set', categoryId: editId!, limitCents: c });
    toast(`${category(editId!).name} budget saved`);
    setEditId(null);
  };
  const remove = () => {
    const prev = data.budgets[editId!] as Cents;
    const id = editId!;
    dispatch({ type: 'budget/set', categoryId: id, limitCents: 0 as Cents });
    toast(`${category(id).name} budget removed`, { label: 'Undo', run: () => dispatch({ type: 'budget/set', categoryId: id, limitCents: prev }) });
    setEditId(null);
  };

  const row = (l: BudgetLine) => {
    const c = category(l.categoryId);
    return (
      <li key={l.categoryId}>
        <button type="button" onClick={() => open(l.categoryId)} className="w-full rounded-2xl px-3 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-night-800/60">
          <div className="mb-2 flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-lg dark:bg-night-800" aria-hidden>{c.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center justify-between gap-2 text-[15px] font-semibold">
                <span className="truncate">{c.name}</span>
                <span className="tabular shrink-0">{formatMoney(l.spentCents)} <span className="caption font-normal">of {formatMoney(l.limitCents, { noCents: true })}</span></span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <StatusText status={l.status} />
                <span className="caption tabular">{l.remainingCents >= 0 ? `${formatMoney(l.remainingCents)} left` : `${formatMoney(-l.remainingCents as Cents)} over`} · {formatPercent(l.utilization, 'en-US', 0)}</span>
              </p>
            </div>
          </div>
          <ProgressBar value={l.utilization} status={l.status === 'over' ? 'over' : l.status === 'warning' ? 'warning' : 'ok'} label={`${c.name}: ${formatPercent(l.utilization, 'en-US', 0)} of budget used`} />
        </button>
      </li>
    );
  };

  return (
    <div>
      <PageHeader title="Budget" subtitle="Set a monthly limit for each category and watch your progress." />
      <div className="mb-4"><MonthPicker month={month} onChange={setMonth} min={addMonths(currentMonth, -3)} max={currentMonth} /></div>

      <Card className="mb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="caption font-medium">{month === currentMonth ? `Spent so far in ${monthLabel(month)}` : `Spent in ${monthLabel(month)}`}</h2>
            <p className="mt-1 text-[32px] font-bold leading-none tracking-tight"><Money cents={totals.spentCents} /></p>
            <p className="muted mt-1 text-[15px]">of <Money cents={totals.limitCents} /> budgeted</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold tabular">{totals.within}/{totals.count}</p>
            <p className="caption">categories within limit</p>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={overallU} status={overallU > 1 ? 'over' : overallU >= 0.8 ? 'warning' : 'ok'} label={`Total budget used: ${formatPercent(overallU, 'en-US', 0)}`} />
          <p className="caption mt-2">
            {totals.limitCents - totals.spentCents >= 0
              ? `${formatMoney((totals.limitCents - totals.spentCents) as Cents)} left in your overall budget (${formatPercent(overallU, 'en-US', 0)} used).`
              : `${formatMoney((totals.spentCents - totals.limitCents) as Cents)} over your overall budget.`}
          </p>
          {left === null ? (
            <p className="caption mt-1"><a href={href('/settings/profile')} className="font-medium text-brand-800 dark:text-brand-400">Add your monthly income</a> to see how much is left to budget.</p>
          ) : (
            <p className="caption mt-1">
              {left >= 0
                ? `Monthly income ${formatMoney(income, { noCents: true })} · ${formatMoney(left, { noCents: true })} not yet assigned to a budget.`
                : `Your budgets add up to ${formatMoney(-left as Cents, { noCents: true })} more than your monthly income of ${formatMoney(income, { noCents: true })}.`}
            </p>
          )}
        </div>
      </Card>

      <Card className="!p-2">
        {sorted.length
          ? <ul className="divide-y divide-slate-100 dark:divide-white/5">{sorted.map(row)}</ul>
          : <p className="muted px-3 py-4 text-[15px]">No budgets yet. Choose a category below and set a monthly limit.</p>}
      </Card>

      {unbudgeted.length > 0 && (
        <Card className="mt-5">
          <h2 className="section-title mb-3">Add a category budget</h2>
          <div className="flex gap-3">
            <select className="input flex-1" aria-label="Category to budget" value={pickCat} onChange={(e) => setPickCat(e.target.value)}>
              <option value="">Choose a category…</option>
              {unbudgeted.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
            <button type="button" className="btn-primary" disabled={!pickCat} onClick={() => { open(pickCat); setPickCat(''); }}><Plus size={18} aria-hidden /> Add</button>
          </div>
        </Card>
      )}

      <p className="caption mt-4 flex items-center gap-1.5"><Pencil size={14} aria-hidden /> Tap a category to change its limit. Under 80% is on track, 80–100% is close, over 100% is over budget.</p>

      <Sheet open={editId !== null} onClose={() => setEditId(null)} title={editId ? `${category(editId).emoji} ${category(editId).name} budget` : 'Budget'}
        footer={<>
          {editId && data.budgets[editId] ? <button type="button" className="btn-danger" onClick={remove}>Remove</button> : null}
          <button type="button" className="btn-secondary flex-1" onClick={() => setEditId(null)}>Cancel</button>
          <button type="button" className="btn-primary flex-1" onClick={save}>Save</button>
        </>}>
        <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
          <Field label="Monthly limit (USD)" htmlFor="b-amount" error={err} hint="How much you plan to spend in this category each month.">
            <MoneyInput id="b-amount" value={amount} onChange={setAmount} invalid={!!err} describedBy={err ? 'b-amount-error' : 'b-amount-hint'} />
          </Field>
        </form>
      </Sheet>
      <Disclaimer />
    </div>
  );
}
