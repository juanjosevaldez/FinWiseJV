import { category } from '../lib/data/categories';
import { dayLabel } from '../lib/data/dates';
import type { Transaction } from '../lib/data/types';
import { Money } from './ui';

export function TxRow({ tx, onClick, showDate = false }: { tx: Transaction; onClick?: () => void; showDate?: boolean }) {
  const c = category(tx.categoryId);
  const inner = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-xl dark:bg-night-800" aria-hidden>{c.emoji}</span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[15px] font-medium">{tx.description}</span>
        <span className="caption block">{c.name}{showDate ? ` · ${dayLabel(tx.date)}` : ''}</span>
      </span>
      <Money cents={tx.type === 'income' ? tx.amountCents : -tx.amountCents} signed className={`text-[15px] font-semibold ${tx.type === 'income' ? 'text-brand-800 dark:text-brand-400' : ''}`} />
      <span className="sr-only">{tx.type === 'income' ? 'income' : 'expense'}</span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-night-800/60">
      {inner}
    </button>
  ) : (
    <div className="flex items-center gap-3 px-2 py-2.5">{inner}</div>
  );
}
