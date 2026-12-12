import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X, AlertTriangle, CheckCircle2, AlertOctagon, Lightbulb, ThumbsUp } from 'lucide-react';
import { formatMoney, type Cents } from '../lib/finance/money';
import { addMonths, monthLabel } from '../lib/data/dates';
import { href } from '../app/router';

export function Money({ cents, className = '', signed = false, noCents = false }: { cents: number; className?: string; signed?: boolean; noCents?: boolean }) {
  const text = formatMoney(Math.abs(cents) as Cents, { noCents });
  const sign = signed ? (cents > 0 ? '+' : cents < 0 ? '−' : '') : cents < 0 ? '−' : '';
  return <span className={`tabular ${className}`}>{sign}{text}</span>;
}

export function Card({ children, className = '', as: As = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article'; 'aria-labelledby'?: string }) {
  return (
    <As className={`card p-5 ${className}`} {...rest}>
      {children}
    </As>
  );
}

export function PageHeader({ title, subtitle, action, back }: { title: string; subtitle?: ReactNode; action?: ReactNode; back?: { label: string; to: string } }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {back && (
          <a href={href(back.to)} className="-ml-1 mb-1 inline-flex min-h-[32px] items-center gap-0.5 rounded-lg pr-2 text-[15px] font-medium text-brand-800 dark:text-brand-400">
            <ChevronLeft size={18} aria-hidden /> {back.label}
          </a>
        )}
        <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">{title}</h1>
        {subtitle && <p className="muted mt-1 text-[15px]">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function ProgressBar({ value, status = 'ok', label }: { value: number; status?: 'ok' | 'warning' | 'over' | 'brand'; label: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const color =
    status === 'over' ? 'bg-danger-700 dark:bg-danger-400' : status === 'warning' ? 'bg-warning-700 dark:bg-warning-400' : 'bg-brand-800 dark:bg-brand-400';
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
      <div className={`h-full rounded-full ${color} transition-[width] duration-300`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function MonthPicker({ month, onChange, min, max }: { month: string; onChange: (m: string) => void; min?: string; max?: string }) {
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-card ring-1 ring-black/[0.04] dark:bg-night-900 dark:ring-white/10">
      <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-night-800" onClick={() => onChange(prev)} disabled={!!min && prev < min} aria-label={`Previous month, ${monthLabel(prev)}`}>
        <ChevronLeft size={18} aria-hidden />
      </button>
      <span className="min-w-[8.5rem] text-center text-[15px] font-semibold" aria-live="polite">{monthLabel(month)}</span>
      <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-night-800" onClick={() => onChange(next)} disabled={!!max && next > max} aria-label={`Next month, ${monthLabel(next)}`}>
        <ChevronRight size={18} aria-hidden />
      </button>
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex w-full rounded-xl bg-slate-200/70 p-1 dark:bg-white/10">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-[36px] flex-1 rounded-lg px-3 text-sm font-semibold transition-colors ${value === o.value ? 'bg-white text-ink-900 shadow-sm dark:bg-night-700 dark:text-white' : 'text-ink-600 dark:text-slate-300'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Modal sheet built on <dialog>: native focus trap, Esc to close, returns focus. */
export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-black/40 backdrop:animate-fade sm:m-auto sm:max-w-lg"
    >
      {open && (
        <div className="animate-sheet flex max-h-[92dvh] flex-col rounded-t-[1.75rem] bg-white text-ink-900 dark:bg-night-900 dark:text-slate-50 sm:rounded-[1.75rem]">
          <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-4">
            <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
            <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-ink-600 hover:bg-slate-200 dark:bg-night-800 dark:text-slate-300" aria-label="Close">
              <X size={18} aria-hidden />
            </button>
          </div>
          <div className="overflow-y-auto px-5 pb-4">{children}</div>
          {footer && <div className="flex gap-3 border-t border-slate-100 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-white/10">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div className="mb-4">
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && !error && <p id={`${htmlFor}-hint`} className="caption mt-1">{hint}</p>}
      {error && <p id={`${htmlFor}-error`} className="mt-1 text-sm font-medium text-danger-700 dark:text-danger-400">{error}</p>}
    </div>
  );
}

export function MoneyInput({ id, value, onChange, invalid, describedBy }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean; describedBy?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500 dark:text-slate-400" aria-hidden>$</span>
      <input id={id} inputMode="decimal" autoComplete="off" className="input tabular pl-7" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} aria-describedby={describedBy} placeholder="0.00" />
    </div>
  );
}

const SEV = {
  alert: { icon: AlertOctagon, cls: 'text-danger-700 bg-red-50 dark:text-danger-400 dark:bg-red-500/10', label: 'Alert' },
  warning: { icon: AlertTriangle, cls: 'text-warning-700 bg-amber-50 dark:text-warning-400 dark:bg-amber-400/10', label: 'Heads-up' },
  tip: { icon: Lightbulb, cls: 'text-brand-800 bg-brand-50 dark:text-brand-400 dark:bg-brand-400/10', label: 'Tip' },
  positive: { icon: ThumbsUp, cls: 'text-brand-800 bg-brand-50 dark:text-brand-400 dark:bg-brand-400/10', label: 'Nice' },
} as const;

export function SeverityIcon({ severity }: { severity: keyof typeof SEV }) {
  const s = SEV[severity];
  const Icon = s.icon;
  return (
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.cls}`}>
      <Icon size={20} aria-hidden />
      <span className="sr-only">{s.label}:</span>
    </span>
  );
}

export function StatusText({ status }: { status: 'on-track' | 'warning' | 'over' }) {
  if (status === 'over')
    return (
      <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-danger-700 dark:text-danger-400">
        <AlertOctagon size={14} aria-hidden /> Over budget
      </span>
    );
  if (status === 'warning')
    return (
      <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-warning-700 dark:text-warning-400">
        <AlertTriangle size={14} aria-hidden /> Close to limit
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-800 dark:text-brand-400">
      <CheckCircle2 size={14} aria-hidden /> On track
    </span>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 text-4xl" aria-hidden>{icon}</div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="muted mt-1 max-w-sm text-[15px]">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Disclaimer({ children }: { children?: ReactNode }) {
  return (
    <p className="caption mt-6 text-center">
      {children ?? 'Educational prototype. FinWise is not a bank or financial adviser, and nothing here is financial advice.'}
    </p>
  );
}
