'use client';

const CATEGORY_COLORS = {
  'Food & Dining':  'bg-orange-100 text-orange-700',
  'Transportation': 'bg-blue-100 text-blue-700',
  'Shopping':       'bg-pink-100 text-pink-700',
  'Entertainment':  'bg-purple-100 text-purple-700',
  'Healthcare':     'bg-red-100 text-red-700',
  'Housing':        'bg-yellow-100 text-yellow-700',
  'Utilities':      'bg-cyan-100 text-cyan-700',
  'Education':      'bg-green-100 text-green-700',
  'Travel':         'bg-indigo-100 text-indigo-700',
  'Other':          'bg-gray-100 text-gray-600',
};

const CATEGORY_BAR = {
  'Food & Dining': 'bg-orange-400', 'Transportation': 'bg-blue-400',
  'Shopping': 'bg-pink-400', 'Entertainment': 'bg-purple-400',
  'Healthcare': 'bg-red-400', 'Housing': 'bg-yellow-400',
  'Utilities': 'bg-cyan-400', 'Education': 'bg-green-400',
  'Travel': 'bg-indigo-400', 'Other': 'bg-gray-400',
};

const expenseTotal = (e) => e.items.reduce((s, i) => s + i.amount, 0);

function Skeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 animate-pulse">
      <div className="h-3 bg-slate-200 rounded w-24 mb-3" />
      <div className="h-8 bg-slate-100 rounded w-32 mb-2" />
      <div className="h-3 bg-slate-100 rounded w-20" />
    </div>
  );
}

export default function SummaryCards({ expenses, loading }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton /><Skeleton /><Skeleton />
        </div>
      </div>
    );
  }

  const total = expenses.reduce((s, e) => s + expenseTotal(e), 0);
  const now = new Date();
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const thisMonthTotal = thisMonth.reduce((s, e) => s + expenseTotal(e), 0);

  // Category breakdown
  const catMap = {};
  expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + expenseTotal(e); });
  const categories = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

  // Monthly breakdown
  const monthMap = {};
  expenses.forEach(e => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'short', year: 'numeric' });
    monthMap[key] = monthMap[key] || { label, total: 0, count: 0 };
    monthMap[key].total += expenseTotal(e);
    monthMap[key].count += 1;
  });
  const months = Object.entries(monthMap).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-lift bg-indigo-600 rounded-2xl p-6 text-white shadow-sm">
          <p className="text-indigo-200 text-xs font-semibold uppercase tracking-wider">Total Spent</p>
          <p className="text-3xl font-bold mt-2">{total.toFixed(2)} <span className="text-lg font-normal">PKR</span></p>
          <p className="text-indigo-300 text-sm mt-1">{expenses.length} expense{expenses.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="card-lift bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">This Month</p>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-white">{thisMonthTotal.toFixed(2)} <span className="text-lg font-normal text-gray-400">PKR</span></p>
          <p className="text-gray-400 text-sm mt-1">{thisMonth.length} expense{thisMonth.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="card-lift bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Avg per Expense</p>
          <p className="text-3xl font-bold mt-2 text-gray-800 dark:text-white">
            {expenses.length > 0 ? (total / expenses.length).toFixed(2) : '0.00'} <span className="text-lg font-normal text-gray-400">PKR</span>
          </p>
          <p className="text-gray-400 text-sm mt-1">all time</p>
        </div>
      </div>

      {(categories.length > 0 || months.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">By Category</h3>
              <div className="space-y-3">
                {categories.map(([cat, amt]) => (
                  <div key={cat} className="flex items-center gap-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[cat] || 'bg-gray-100 text-gray-600'} whitespace-nowrap`}>{cat}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div className={`${CATEGORY_BAR[cat] || 'bg-gray-400'} h-1.5 rounded-full`} style={{ width: `${(amt / total) * 100}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-gray-600 w-20 text-right shrink-0">{amt.toFixed(0)} PKR</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {months.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Monthly</h3>
              <div className="space-y-3">
                {months.map(([, { label, total: mTotal, count }]) => {
                  const max = Math.max(...months.map(([, v]) => v.total));
                  return (
                    <div key={label} className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-20 shrink-0">{label}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-indigo-400 h-1.5 rounded-full" style={{ width: `${(mTotal / max) * 100}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-gray-600 shrink-0">{mTotal.toFixed(0)} <span className="text-gray-400">({count})</span></span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
