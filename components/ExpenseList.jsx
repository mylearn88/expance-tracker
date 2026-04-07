'use client';

import ExpenseItem from './ExpenseItem';

function SkeletonRow() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse flex items-center gap-4">
      <div className="w-11 h-11 bg-slate-100 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-slate-200 rounded w-28" />
        <div className="h-2.5 bg-slate-100 rounded w-44" />
      </div>
      <div className="h-5 bg-slate-200 rounded w-14 shrink-0" />
    </div>
  );
}

export default function ExpenseList({ expenses, loading, onDelete, onEdit }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center">
        <div className="text-5xl mb-4 select-none">💸</div>
        <h3 className="text-lg font-semibold text-gray-700">No expenses found</h3>
        <p className="text-gray-400 text-sm mt-1">
          Try adjusting your filters or add your first expense.
        </p>
      </div>
    );
  }

  // Group expenses by date (sorted latest first)
  const grouped = new Map();
  expenses.forEach((e) => {
    const d = new Date(e.date);
    const key = d.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(e);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Transactions</h2>
        <span className="text-xs text-gray-400">{expenses.length} total</span>
      </div>

      {Array.from(grouped.entries()).map(([date, items]) => {
        const dayTotal = items.reduce((sum, e) => sum + e.amount, 0);
        return (
          <div key={date}>
            <div className="flex justify-between items-center mb-2 px-1">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{date}</span>
              <span className="text-xs font-semibold text-gray-500">${dayTotal.toFixed(2)}</span>
            </div>
            <div className="space-y-2">
              {items.map((expense) => (
                <ExpenseItem
                  key={expense._id}
                  expense={expense}
                  onDelete={onDelete}
                  onEdit={onEdit}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
