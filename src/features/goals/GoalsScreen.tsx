import { useMemo, useState } from 'react';
import { Plus, PlusCircle, Pencil } from 'lucide-react';
import { newId, useStore } from '../../app/store';
import { Card, Disclaimer, EmptyState, Field, Money, MoneyInput, PageHeader, ProgressBar, Sheet } from '../../components/ui';
import { useToast } from '../../components/toast';
import { monthsToGoal, type GoalTimeResult } from '../../lib/finance/calculators';
import { addMonthsLabel } from '../../lib/data/dates';
import { centsToMajor, formatMoney, formatPercent, parseMoneyInput, type Cents } from '../../lib/finance/money';
import type { Goal } from '../../lib/data/types';

const EMOJIS = ['🛟', '✈️', '💻', '🏡', '🚗', '🎓', '💍', '🎁', '📈', '🐶'];

function etaText(r: GoalTimeResult, currentMonth: string): string {
  if (r.kind === 'reached') return 'Goal reached 🎉';
  if (r.kind === 'unreachable') return 'Add a monthly amount to get there';
  return `${r.months} month${r.months === 1 ? '' : 's'} to go · around ${addMonthsLabel(currentMonth, r.months)}`;
}

interface Draft { id?: string; name: string; emoji: string; target: string; saved: string; monthly: string; rate: string }
const empty: Draft = { name: '', emoji: '🎁', target: '', saved: '0', monthly: '', rate: '0' };

export default function GoalsScreen() {
  const { data, dispatch, currentMonth } = useStore();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addTo, setAddTo] = useState<Goal | null>(null);
  const [addAmt, setAddAmt] = useState('');
  const [addErr, setAddErr] = useState('');

  const totalSaved = data.goals.reduce((s, g) => s + g.savedCents, 0);
  const totalTarget = data.goals.reduce((s, g) => s + g.targetCents, 0);

  const edit = (g?: Goal) => {
    setErrors({});
    setDraft(g ? { id: g.id, name: g.name, emoji: g.emoji, target: centsToMajor(g.targetCents).toFixed(2), saved: centsToMajor(g.savedCents).toFixed(2), monthly: centsToMajor(g.monthlyCents).toFixed(2), rate: String(+(g.annualRate * 100).toFixed(2)) } : { ...empty });
  };

  const parsed = useMemo(() => {
    if (!draft) return null;
    const target = parseMoneyInput(draft.target);
    const saved = parseMoneyInput(draft.saved || '0');
    const monthly = parseMoneyInput(draft.monthly || '0');
    const rate = Number(draft.rate || '0');
    return { target, saved, monthly, rate: Number.isFinite(rate) && rate >= 0 && rate <= 20 ? rate / 100 : null };
  }, [draft]);

  const preview = parsed && parsed.target && parsed.saved !== null && parsed.monthly !== null && parsed.rate !== null ? monthsToGoal(parsed.target, parsed.saved, parsed.monthly, parsed.rate) : null;

  const save = () => {
    if (!draft || !parsed) return;
    const e: Record<string, string> = {};
    if (!draft.name.trim()) e.name = 'Give your goal a name.';
    if (!parsed.target || parsed.target <= 0) e.target = 'Enter a target greater than 0.';
    if (parsed.saved === null) e.saved = 'Enter a valid amount (or 0).';
    if (parsed.monthly === null) e.monthly = 'Enter a valid amount (or 0).';
    if (parsed.rate === null) e.rate = 'Use a rate between 0 and 20%.';
    setErrors(e);
    if (Object.keys(e).length) return;
    dispatch({ type: 'goal/upsert', goal: { id: draft.id ?? newId('goal'), name: draft.name.trim().slice(0, 40), emoji: draft.emoji, targetCents: parsed.target!, savedCents: parsed.saved!, monthlyCents: parsed.monthly!, annualRate: parsed.rate! } });
    toast(draft.id ? 'Goal updated' : 'Goal created');
    setDraft(null);
  };
  const remove = () => {
    const g = data.goals.find((x) => x.id === draft?.id);
    if (!g) return;
    dispatch({ type: 'goal/delete', id: g.id });
    toast('Goal deleted', { label: 'Undo', run: () => dispatch({ type: 'goal/upsert', goal: g }) });
    setDraft(null);
  };
  const contribute = () => {
    const c = parseMoneyInput(addAmt);
    if (!addTo) return;
    if (c === null || c <= 0) return setAddErr('Enter an amount greater than 0.');
    dispatch({ type: 'goal/upsert', goal: { ...addTo, savedCents: (addTo.savedCents + c) as Cents } });
    toast(`Added ${formatMoney(c)} to ${addTo.name}`);
    setAddTo(null);
  };

  const set = (k: keyof Draft) => (v: string) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <div>
      <PageHeader title="Goals" subtitle="Save for what matters, one step at a time." action={<button type="button" className="btn-primary" onClick={() => edit()}><Plus size={18} aria-hidden /> <span className="hidden sm:inline">New goal</span><span className="sm:hidden">New</span></button>} />

      {data.goals.length > 0 && (
        <Card className="mb-5">
          <p className="caption font-medium">Saved across all goals</p>
          <p className="mt-1 text-[32px] font-bold leading-none tracking-tight"><Money cents={totalSaved} /></p>
          <p className="muted mb-3 mt-1 text-[15px]">of <Money cents={totalTarget} /> · {formatPercent(totalTarget ? totalSaved / totalTarget : 0, 'en-US', 0)}</p>
          <ProgressBar value={totalTarget ? totalSaved / totalTarget : 0} label="Total progress across goals" />
        </Card>
      )}

      {data.goals.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.goals.map((g) => {
            const r = monthsToGoal(g.targetCents, g.savedCents, g.monthlyCents, g.annualRate);
            const p = g.targetCents ? g.savedCents / g.targetCents : 0;
            return (
              <li key={g.id} className="card flex flex-col p-5">
                <div className="mb-4 flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl dark:bg-night-800" aria-hidden>{g.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[17px] font-semibold">{g.name}</h2>
                    <p className="caption">{formatMoney(g.monthlyCents)}/month{g.annualRate > 0 ? ` · ${formatPercent(g.annualRate)} interest` : ''}</p>
                  </div>
                  <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-ink-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-800" onClick={() => edit(g)} aria-label={`Edit ${g.name}`}>
                    <Pencil size={17} aria-hidden />
                  </button>
                </div>
                <p className="mb-2 flex items-baseline justify-between text-[15px]">
                  <span className="text-xl font-bold tabular"><Money cents={g.savedCents} /></span>
                  <span className="caption tabular">of {formatMoney(g.targetCents)} · {formatPercent(Math.min(1, p), 'en-US', 0)}</span>
                </p>
                <ProgressBar value={p} label={`${g.name}: ${formatPercent(Math.min(1, p), 'en-US', 0)} saved`} />
                <p className="muted mt-3 text-sm">{etaText(r, currentMonth)}</p>
                <button type="button" className="btn-secondary mt-4" onClick={() => { setAddTo(g); setAddAmt(''); setAddErr(''); }} disabled={g.savedCents >= g.targetCents}>
                  <PlusCircle size={18} aria-hidden /> Add money
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="🎯" title="No goals yet" body="Create a goal like an emergency fund or a trip and see when you'll reach it." action={<button type="button" className="btn-primary" onClick={() => edit()}><Plus size={18} aria-hidden /> New goal</button>} />
      )}

      <Sheet open={draft !== null} onClose={() => setDraft(null)} title={draft?.id ? 'Edit goal' : 'New goal'}
        footer={<>
          {draft?.id && <button type="button" className="btn-danger" onClick={remove}>Delete</button>}
          <button type="button" className="btn-secondary flex-1" onClick={() => setDraft(null)}>Cancel</button>
          <button type="button" className="btn-primary flex-1" onClick={save}>Save</button>
        </>}>
        {draft && (
          <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
            <Field label="Goal name" htmlFor="g-name" error={errors.name}>
              <input id="g-name" className="input" value={draft.name} maxLength={40} onChange={(e) => set('name')(e.target.value)} placeholder="e.g. Summer trip" aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? 'g-name-error' : undefined} />
            </Field>
            <fieldset className="mb-4">
              <legend className="label">Icon</legend>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map((e) => (
                  <label key={e} className={`grid h-11 w-11 cursor-pointer place-items-center rounded-xl border text-xl has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-700 ${draft.emoji === e ? 'border-brand-900 bg-brand-50 dark:border-brand-400 dark:bg-night-800' : 'border-slate-200 dark:border-white/10'}`}>
                    <input type="radio" name="g-emoji" className="sr-only" checked={draft.emoji === e} onChange={() => set('emoji')(e)} aria-label={`Icon ${e}`} />
                    <span aria-hidden>{e}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Target" htmlFor="g-target" error={errors.target}><MoneyInput id="g-target" value={draft.target} onChange={set('target')} invalid={!!errors.target} describedBy={errors.target ? 'g-target-error' : undefined} /></Field>
              <Field label="Saved so far" htmlFor="g-saved" error={errors.saved}><MoneyInput id="g-saved" value={draft.saved} onChange={set('saved')} invalid={!!errors.saved} /></Field>
              <Field label="Monthly saving" htmlFor="g-monthly" error={errors.monthly}><MoneyInput id="g-monthly" value={draft.monthly} onChange={set('monthly')} invalid={!!errors.monthly} /></Field>
              <Field label="Interest (% per year)" htmlFor="g-rate" error={errors.rate}>
                <input id="g-rate" className="input tabular" inputMode="decimal" value={draft.rate} onChange={(e) => set('rate')(e.target.value)} aria-invalid={!!errors.rate || undefined} />
              </Field>
            </div>
            <div className="rounded-2xl bg-brand-50 p-4 text-[15px] text-brand-900 dark:bg-night-800 dark:text-brand-200" aria-live="polite">
              {preview ? etaText(preview, currentMonth) : 'Enter a target and a monthly amount to see when you’ll get there.'}
            </div>
          </form>
        )}
      </Sheet>

      <Sheet open={addTo !== null} onClose={() => setAddTo(null)} title={addTo ? `Add to ${addTo.name}` : 'Add money'}
        footer={<><button type="button" className="btn-secondary flex-1" onClick={() => setAddTo(null)}>Cancel</button><button type="button" className="btn-primary flex-1" onClick={contribute}>Add</button></>}>
        <form onSubmit={(e) => { e.preventDefault(); contribute(); }} noValidate>
          <Field label="Amount (USD)" htmlFor="g-add" error={addErr} hint="This only updates the goal in FinWise — no money moves.">
            <MoneyInput id="g-add" value={addAmt} onChange={setAddAmt} invalid={!!addErr} describedBy={addErr ? 'g-add-error' : 'g-add-hint'} />
          </Field>
        </form>
      </Sheet>
      <Disclaimer />
    </div>
  );
}
