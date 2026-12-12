import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Field, MoneyInput, Segmented, Sheet } from '../../components/ui';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../lib/data/categories';
import type { Transaction, TxType } from '../../lib/data/types';
import { centsToMajor, parseMoneyInput } from '../../lib/finance/money';
import { newId } from '../../app/store';

export function TxForm({ open, initial, today, onClose, onSave, onDelete }: {
  open: boolean; initial: Transaction | null; today: string; onClose: () => void; onSave: (t: Transaction) => void; onDelete?: (t: Transaction) => void;
}) {
  const [type, setType] = useState<TxType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('groceries');
  const [date, setDate] = useState(today);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setType(initial?.type ?? 'expense');
    setAmount(initial ? centsToMajor(initial.amountCents).toFixed(2) : '');
    setDescription(initial?.description ?? '');
    setCategoryId(initial?.categoryId ?? 'groceries');
    setDate(initial?.date ?? today);
    setErrors({});
  }, [open, initial, today]);

  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const changeType = (t: TxType) => {
    setType(t);
    setCategoryId(t === 'income' ? 'salary' : 'groceries');
  };

  const submit = () => {
    const e: Record<string, string> = {};
    const cents = parseMoneyInput(amount);
    if (cents === null || cents <= 0) e.amount = 'Enter an amount greater than 0, like 25.50.';
    else if (cents > 100_000_000) e.amount = 'That amount is too large for this demo.';
    if (!description.trim()) e.description = 'Add a short description.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = 'Pick a date.';
    setErrors(e);
    if (Object.keys(e).length || cents === null) return;
    onSave({ id: initial?.id ?? newId('tx'), type, amountCents: cents, description: description.trim().slice(0, 80), categoryId, date });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={initial ? 'Edit transaction' : 'New transaction'}
      footer={
        <>
          {initial && onDelete && (
            <button type="button" className="btn-danger" onClick={() => onDelete(initial)} aria-label="Delete transaction">
              <Trash2 size={18} aria-hidden />
            </button>
          )}
          <button type="button" className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-primary flex-1" onClick={submit}>Save</button>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <div className="mb-4">
          <Segmented label="Transaction type" value={type} onChange={changeType} options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]} />
        </div>
        <Field label="Amount (USD)" htmlFor="tx-amount" error={errors.amount}>
          <MoneyInput id="tx-amount" value={amount} onChange={setAmount} invalid={!!errors.amount} describedBy={errors.amount ? 'tx-amount-error' : undefined} />
        </Field>
        <Field label="Description" htmlFor="tx-desc" error={errors.description}>
          <input id="tx-desc" className="input" value={description} maxLength={80} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. FreshMart groceries" aria-invalid={!!errors.description || undefined} aria-describedby={errors.description ? 'tx-desc-error' : undefined} />
        </Field>
        <fieldset className="mb-4">
          <legend className="label">Category</legend>
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <label key={c.id} className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-700 ${categoryId === c.id ? 'border-brand-900 bg-brand-900 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-night-950' : 'border-slate-300 dark:border-white/15'}`}>
                <input type="radio" name="tx-cat" value={c.id} checked={categoryId === c.id} onChange={() => setCategoryId(c.id)} className="sr-only" />
                <span aria-hidden>{c.emoji}</span> {c.name}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Date" htmlFor="tx-date" error={errors.date}>
          <input id="tx-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <button type="submit" className="sr-only">Save</button>
      </form>
    </Sheet>
  );
}
