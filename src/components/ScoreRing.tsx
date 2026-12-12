/** Circular score indicator; the number and band are always shown as text too (not color alone). */
export function ScoreRing({ score, size = 112, stroke = 10, onDark = false }: { score: number; size?: number; stroke?: number; onDark?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={onDark ? 'stroke-white/15' : 'stroke-slate-200 dark:stroke-white/10'} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off}
        className={`transition-[stroke-dashoffset] duration-500 ${onDark ? 'stroke-brand-400' : 'stroke-brand-800 dark:stroke-brand-400'}`} />
    </svg>
  );
}
