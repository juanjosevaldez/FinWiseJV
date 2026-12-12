import { useMemo, useState } from 'react';
import { Plus, Search, RotateCcw } from 'lucide-react';
import { useStore } from '../../app/store';
import { PageHeader, Segmented, Card, Money, MonthPicker, EmptyState, Disclaimer } from '../../components/ui';
import { TxRow } from '../../components/TxRow';
import { useToast } from '../../components/toast';
import { TxForm } from './TxForm';
import { dayLabel, addMonths } from '../../lib/data/dates';
import { monthSummary } from '../../lib/finance/metrics';
import { CATEGORIES, category } from '../../lib/data/categories';
import type { Transaction } from '../../lib/data/types';

type Filter = 'all' | 'income' | 'expense';

export default function TransactionsScreen() {
  const { data, dispatch, today, currentMonth, resetDemo } = useStore();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState<Filter>('all');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [open, setOpen] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.transactions.filter(
      (t) => t.date.startsWith(month) && (filter === 'all' || t.type === filter) && (!cat || t.categoryId === cat) &&
        (!needle || t.description.toLowerCase().includes(needle) || category(t.categoryId).name.toLowerCase().includes(needle)),
    );
  }, [data.transactions, month, filter, cat, q]);
  const s = useMemo(() => monthSummary(data.transactions, month), [data.transactions, month]);

  const groups = useMemo(() => {
    const m = new Map<string, Transaction[]>();
    for (const t of list) m.set(t.date, [...(m.get(t.date) ?? []), t]);
    return [...m.entries()];
  }, [list]);

  const openNew = () => { setEditing(null); setOpen(true); };
  const save = (t: Transaction) => {
    dispatch({ type: 'tx/upsert', tx: t });
    setOpen(false);
    toast(editing ? 'Transaction updated' : 'Transaction added');
    if (!t.date.startsWith(month)) setMonth(t.date.slice(0, 7));
  };
  const remove = (t: Transaction) => {
    dispatch({ type: 'tx/delete', id: t.id });
    setOpen(false);
    toast('Transaction deleted', { label: 'Undo', run: () => dispatch({ type: 'tx/upsert', tx: t }) });
  };

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle={data.mode === 'demo' ? 'Demo transactions — add, edit or delete any of them.' : 'Your transactions — add, edit or delete any of them.'}
        action={<button type="button" className="btn-primary hidden sm:inline-flex" onClick={openNew}><Plus size={18} aria-hidden /> Add</button>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <MonthPicker month={month} onChange={setMonth} min={addMonths(currentMonth, -12)} max={addMonths(currentMonth, 1)} />
        <div className="flex gap-4 text-sm">
          <span>In <Money cents={s.incomeCents} className="font-semibold text-brand-800 dark:text-brand-400" /></span>
          <span>Out <Money cents={s.expensesCents} className="font-semibold" /></span>
        </div>
      </div>

      <Card className="mb-4 space-y-3 !p-4">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" aria-hidden />
          <input type="search" className="input pl-10" placeholder="Search transactions" aria-label="Search transactions" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="sm:flex-1">
            <Segmented label="Show" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'income', label: 'Income' }, { value: 'expense', label: 'Expenses' }]} />
          </div>
          <select className="input sm:w-56" aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </Card>

      {groups.length ? (
        <div className="space-y-4">
          {groups.map(([date, txs]) => (
            <section key={date} aria-label={dayLabel(date)}>
              <h2 className="caption mb-1 px-1 font-semibold uppercase tracking-wide">{dayLabel(date)}</h2>
              <div className="card p-1.5">
                {txs.map((t) => <TxRow key={t.id} tx={t} onClick={() => { setEditing(t); setOpen(true); }} />)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState icon="🧾" title="No transactions found" body={data.transactions.length ? 'Try another month, filter or search.' : data.mode === 'demo' ? 'All demo transactions were deleted.' : 'Add your first income or expense to get started.'}
          action={data.transactions.length || data.mode === 'personal' ? <button type="button" className="btn-primary" onClick={openNew}><Plus size={18} aria-hidden /> Add transaction</button> : <button type="button" className="btn-primary" onClick={resetDemo}><RotateCcw size={18} aria-hidden /> Restore demo data</button>} />
      )}

      <button type="button" onClick={openNew} className="btn-primary fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 h-14 w-14 rounded-full p-0 shadow-xl sm:hidden" aria-label="Add transaction">
        <Plus size={26} aria-hidden />
      </button>

      <TxForm open={open} initial={editing} today={today} onClose={() => setOpen(false)} onSave={save} onDelete={remove} />
      <Disclaimer />
    </div>
  );
}
