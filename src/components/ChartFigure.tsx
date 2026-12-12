import { useState, type ReactNode } from 'react';
import { Table2, BarChart3 } from 'lucide-react';

/** Accessible chart wrapper: text summary + "View as table" toggle (docs/11 §5). */
export function ChartFigure({ title, summary, table, children }: { title: string; summary: string; table: { caption: string; headers: string[]; rows: (string | number)[][] }; children: ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <figure className="m-0">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="section-title">{title}</h2>
          <figcaption className="caption mt-0.5">{summary}</figcaption>
        </div>
        <button type="button" className="btn-ghost -mr-2 min-h-[40px] shrink-0 px-3 text-sm" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
          {asTable ? <BarChart3 size={16} aria-hidden /> : <Table2 size={16} aria-hidden />}
          {asTable ? 'Chart' : 'Table'}
        </button>
      </div>
      {asTable ? (
        <div className="overflow-x-auto">
          <table className="tabular w-full text-left text-sm">
            <caption className="sr-only">{table.caption}</caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10">
                {table.headers.map((h, i) => (
                  <th key={h} scope="col" className={`py-2 pr-3 font-semibold ${i > 0 ? 'text-right' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                  {r.map((c, j) =>
                    j === 0 ? <th key={j} scope="row" className="py-2 pr-3 font-medium">{c}</th> : <td key={j} className="py-2 pr-3 text-right">{c}</td>,
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div aria-hidden="true">{children}</div>
      )}
    </figure>
  );
}
