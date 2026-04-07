// Shared skeleton loader components — no 'use client' needed (pure markup)

function Pulse({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 dark:bg-slate-700 rounded-xl ${className}`} />
  );
}

// ── KPI row (4 cards) ──────────────────────────────────────────────────────
export function KpiSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
        >
          <Pulse className="h-3 w-24" />
          <Pulse className="h-8 w-32" />
          <Pulse className="h-2.5 w-20" />
        </div>
      ))}
    </div>
  );
}

// ── Chart grid (2×2) ───────────────────────────────────────────────────────
export function ChartGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
        >
          <Pulse className="h-4 w-40" />
          <Pulse className="h-52 w-full" />
        </div>
      ))}
    </div>
  );
}

// ── Expense list rows ──────────────────────────────────────────────────────
export function ExpenseListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4"
        >
          <Pulse className="w-11 h-11 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Pulse className="h-3 w-28" />
            <Pulse className="h-2.5 w-44" />
          </div>
          <Pulse className="h-5 w-14 shrink-0" />
        </div>
      ))}
    </div>
  );
}

// ── Summary cards row ──────────────────────────────────────────────────────
export function SummaryCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
        >
          <Pulse className="h-3 w-20" />
          <Pulse className="h-7 w-24" />
        </div>
      ))}
    </div>
  );
}

// ── Table rows ─────────────────────────────────────────────────────────────
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800">
        <Pulse className="h-4 w-32" />
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-5 py-3.5 flex items-center gap-4">
            <Pulse className="h-3 w-20" />
            <Pulse className="h-3 w-32 flex-1" />
            <Pulse className="h-3 w-16" />
            <Pulse className="h-3 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}
