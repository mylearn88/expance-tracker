'use client';

import dynamic from 'next/dynamic';
import { Suspense, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAnalytics } from '@/features/analytics/hooks/useAnalytics';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { KpiSkeleton, ChartGridSkeleton } from '@/components/ui/Skeletons';
import { exportToCSV } from '@/lib/analytics';
import { toast } from 'sonner';
import CountUp from 'react-countup';

// ── Dynamic chart imports ────────────────────────────────────────────────────
const LineChart      = dynamic(() => import('recharts').then((m) => m.LineChart),      { ssr: false });
const BarChart       = dynamic(() => import('recharts').then((m) => m.BarChart),       { ssr: false });
const PieChart       = dynamic(() => import('recharts').then((m) => m.PieChart),       { ssr: false });
const AreaChart      = dynamic(() => import('recharts').then((m) => m.AreaChart),      { ssr: false });
const ResponsiveContainer = dynamic(
  () => import('recharts').then((m) => m.ResponsiveContainer), { ssr: false }
);
const Line           = dynamic(() => import('recharts').then((m) => m.Line),           { ssr: false });
const Bar            = dynamic(() => import('recharts').then((m) => m.Bar),            { ssr: false });
const Pie            = dynamic(() => import('recharts').then((m) => m.Pie),            { ssr: false });
const Cell           = dynamic(() => import('recharts').then((m) => m.Cell),           { ssr: false });
const Area           = dynamic(() => import('recharts').then((m) => m.Area),           { ssr: false });
const XAxis          = dynamic(() => import('recharts').then((m) => m.XAxis),          { ssr: false });
const YAxis          = dynamic(() => import('recharts').then((m) => m.YAxis),          { ssr: false });
const CartesianGrid  = dynamic(() => import('recharts').then((m) => m.CartesianGrid),  { ssr: false });
const Tooltip        = dynamic(() => import('recharts').then((m) => m.Tooltip),        { ssr: false });
const Legend         = dynamic(() => import('recharts').then((m) => m.Legend),         { ssr: false });

// ── Palette ───────────────────────────────────────────────────────────────────
const PALETTE = [
  '#4f46e5','#7c3aed','#0ea5e9','#059669',
  '#d97706','#dc2626','#ec4899','#f97316','#84cc16','#06b6d4',
];

// ── Tiny helpers ──────────────────────────────────────────────────────────────
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4">{children}</h2>;
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200
      dark:border-slate-800 shadow-sm p-5 ${className}`}>
      {children}
    </div>
  );
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay },
});

// ── KPI Card ──────────────────────────────────────────────────────────────────
interface KpiProps {
  label: string; icon: string; value: number;
  prefix?: string; suffix?: string; decimals?: number;
  sub?: string; color: string; delay?: number;
}
function KpiCard({ label, icon, value, prefix = '', suffix = '', decimals = 2, sub, color, delay = 0 }: KpiProps) {
  const [started, setStarted] = useState(false);
  // start animation after mount
  if (typeof window !== 'undefined' && !started) setTimeout(() => setStarted(true), delay * 1000 + 100);

  return (
    <motion.div {...fadeUp(delay)}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1.5 text-3xl font-bold text-slate-900 dark:text-white leading-none">
            {prefix}
            {started ? <CountUp end={value} duration={1.4} decimals={decimals} separator="," /> : '—'}
            {suffix}
          </p>
          {sub && <p className="mt-1.5 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
      </div>
    </motion.div>
  );
}

// ── Tooltip ───────────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { dataKey: string; name: string; color: string; value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: ${p.value.toFixed(2)}</p>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');

  const dateFilters = useMemo(() => ({ startDate, endDate }), [startDate, endDate]);
  const { isLoading, isError, expenses, kpis, trend, catDonut, barData, areaData, insights, comparison } =
    useAnalytics(dateFilters);

  function handleExportCSV() {
    if (expenses.length === 0) { toast.error('No data to export'); return; }
    exportToCSV(expenses);
    toast.success('CSV downloaded');
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Spending trends and insights</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700
                bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none
                focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-500" />
            <span className="text-slate-400 text-xs">—</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700
                bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none
                focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-500" />
            {(startDate || endDate) && (
              <button onClick={() => { setStartDate(''); setEndDate(''); }}
                className="text-xs text-slate-400 hover:text-slate-600 underline">clear</button>
            )}
            <button onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700
                text-white text-xs font-semibold rounded-lg transition-colors">↓ CSV</button>
            <button onClick={() => toast.info('PDF export coming soon')}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-700
                text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-50
                dark:hover:bg-slate-800 transition-colors">↓ PDF</button>
          </div>
        </div>

        {/* KPI cards */}
        <Suspense fallback={<KpiSkeleton />}>
          {isLoading ? (
            <KpiSkeleton />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard label="Total Expenses"   icon="💸" value={kpis.total}      prefix="$" delay={0}    color="bg-indigo-100 dark:bg-indigo-950/50" />
              <KpiCard label="Budget Used"      icon="🎯" value={kpis.budgetUsed} suffix="%" decimals={1} delay={0.1} color="bg-amber-100 dark:bg-amber-950/50"
                sub={`$${kpis.thisTotal.toFixed(0)} of $2,000`} />
              <KpiCard label="Top Category"     icon="🏆" value={0} prefix={kpis.topCat} suffix="" decimals={0} delay={0.2} color="bg-violet-100 dark:bg-violet-950/50"
                sub="Highest spend this month" />
              <KpiCard label="Month-over-Month" icon="📉" value={kpis.savings}   suffix="%" decimals={1} delay={0.3} color="bg-emerald-100 dark:bg-emerald-950/50"
                sub={kpis.savings >= 0 ? 'Saved vs last month' : 'Over last month'} />
            </div>
          )}
        </Suspense>

        {/* Smart Insights */}
        {!isLoading && insights.length > 0 && (
          <motion.div {...fadeUp(0.2)}>
            <SectionTitle>Smart Insights</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {insights.map((ins, i) => (
                <motion.span key={i} {...fadeUp(0.1 * i)}
                  className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium
                    bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200
                    border border-slate-200 dark:border-slate-700 shadow-sm">
                  {ins}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <Suspense fallback={<ChartGridSkeleton />}>
          {isLoading ? (
            <ChartGridSkeleton />
          ) : isError ? (
            <div className="text-center py-12 text-slate-400">Failed to load chart data.</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Line: 12-month trend */}
              <motion.div {...fadeUp(0.15)}>
                <Card>
                  <SectionTitle>12-Month Spending Trend</SectionTitle>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={trend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Line type="monotone" dataKey="amount" name="Spent" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3, fill: '#4f46e5' }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </motion.div>

              {/* Bar: this month vs last */}
              <motion.div {...fadeUp(0.2)}>
                <Card>
                  <SectionTitle>This Month vs Last Month</SectionTitle>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                      <XAxis dataKey="category" tick={{ fontSize: 10 }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="thisMonth" name="This Month" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="lastMonth" name="Last Month" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </motion.div>

              {/* Donut: category breakdown */}
              <motion.div {...fadeUp(0.25)}>
                <Card>
                  <SectionTitle>Expense Breakdown</SectionTitle>
                  {catDonut.length === 0 ? (
                    <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">No data</div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <ResponsiveContainer width="55%" height={220}>
                        <PieChart>
                          <Pie data={catDonut} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                            paddingAngle={3} dataKey="value">
                            {catDonut.map((_: unknown, i: number) => (
                              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v: number) => [`$${v.toFixed(2)}`, '']} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex-1 space-y-1.5 overflow-hidden">
                        {catDonut.slice(0, 6).map((c: { name: string; value: number }, i: number) => (
                          <div key={c.name} className="flex items-center gap-2 text-xs">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                            <span className="text-slate-600 dark:text-slate-400 truncate">{c.name}</span>
                            <span className="ml-auto font-semibold text-slate-800 dark:text-slate-200">${c.value.toFixed(0)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>

              {/* Area: daily spend */}
              <motion.div {...fadeUp(0.3)}>
                <Card>
                  <SectionTitle>Daily Spending — Last 30 Days</SectionTitle>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={areaData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#4f46e5" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
                      <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false}
                        interval={Math.floor(areaData.length / 6)} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="amount" name="Spent" stroke="#4f46e5" strokeWidth={2} fill="url(#areaGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
              </motion.div>
            </div>
          )}
        </Suspense>

        {/* Monthly comparison table */}
        {!isLoading && (
          <motion.div {...fadeUp(0.35)}>
            <SectionTitle>Monthly Comparison</SectionTitle>
            <Card className="overflow-hidden p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    {['Month', 'Expenses', 'Total Spent', 'vs Previous'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {comparison.map((row) => (
                    <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200">{row.label}</td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{row.count}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">${row.total.toFixed(2)}</td>
                      <td className="px-5 py-3.5">
                        {row.change === null ? (
                          <span className="text-slate-400">—</span>
                        ) : (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold
                            ${row.change > 0
                              ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                              : 'bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400'}`}>
                            {row.change > 0 ? '↑' : '↓'} {Math.abs(row.change)}%
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </motion.div>
        )}
      </div>
    </ErrorBoundary>
  );
}
