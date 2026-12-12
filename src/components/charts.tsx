import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useThemeContext } from '../app/theme';
import { formatMoney, type Cents } from '../lib/finance/money';

// Two-series palette validated with the dataviz validator (light on #FFFFFF, dark on #0F2A1F): all checks pass.
export function usePalette() {
  const { isDark } = useThemeContext();
  return isDark
    ? { a: '#16A34A', b: '#3B82F6', grid: 'rgba(255,255,255,0.08)', axis: '#94A3B8', tooltipBg: '#163828', text: '#F8FAFC' }
    : { a: '#15803D', b: '#1D4ED8', grid: '#E2E8F0', axis: '#64748B', tooltipBg: '#FFFFFF', text: '#0F172A' };
}

const money = (v: number) => formatMoney(Math.round(v * 100) as Cents, { compact: true });
const moneyFull = (v: number) => formatMoney(Math.round(v * 100) as Cents);

function tooltipStyle(p: ReturnType<typeof usePalette>) {
  return {
    contentStyle: { background: p.tooltipBg, border: 'none', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.15)', color: p.text, fontSize: 13 },
    labelStyle: { color: p.text, fontWeight: 600 },
    itemStyle: { color: p.text },
    cursor: { fill: p.grid, stroke: p.axis, strokeWidth: 1 },
  };
}

export interface TwoSeriesPoint { label: string; a: number; b: number }

export function IncomeExpenseChart({ data, aName = 'Income', bName = 'Expenses' }: { data: TwoSeriesPoint[]; aName?: string; bName?: string }) {
  const p = usePalette();
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} />
        <YAxis tickFormatter={money} tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} width={52} />
        <Tooltip formatter={(v: number) => moneyFull(v)} {...tooltipStyle(p)} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, color: p.axis }} />
        <Bar dataKey="a" name={aName} fill={p.a} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
        <Bar dataKey="b" name={bName} fill={p.b} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TwoLineChart({ data, aName, bName, xLabel }: { data: TwoSeriesPoint[]; aName: string; bName: string; xLabel: string }) {
  const p = usePalette();
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} minTickGap={24} />
        <YAxis tickFormatter={money} tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} width={52} />
        <Tooltip formatter={(v: number) => moneyFull(v)} labelFormatter={(l) => `${xLabel} ${l}`} {...tooltipStyle(p)} cursor={{ stroke: p.axis, strokeWidth: 1 }} />
        <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, color: p.axis }} />
        <Line type="monotone" dataKey="a" name={aName} stroke={p.a} strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
        <Line type="monotone" dataKey="b" name={bName} stroke={p.b} strokeWidth={2} strokeDasharray="6 4" dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function GrowthChart({ data }: { data: TwoSeriesPoint[] }) {
  const p = usePalette();
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.a} stopOpacity={0.35} />
            <stop offset="100%" stopColor={p.a} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} minTickGap={16} />
        <YAxis tickFormatter={money} tickLine={false} axisLine={false} tick={{ fill: p.axis, fontSize: 12 }} width={56} />
        <Tooltip formatter={(v: number) => moneyFull(v)} labelFormatter={(l) => `Year ${l}`} {...tooltipStyle(p)} cursor={{ stroke: p.axis, strokeWidth: 1 }} />
        <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, color: p.axis }} />
        <Area type="monotone" dataKey="a" name="Projected value" stroke={p.a} strokeWidth={2} fill="url(#gA)" isAnimationActive={false} />
        <Area type="monotone" dataKey="b" name="Total contributed" stroke={p.b} strokeWidth={2} strokeDasharray="6 4" fill="none" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
