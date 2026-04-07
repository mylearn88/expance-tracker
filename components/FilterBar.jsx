'use client';

import { CATEGORIES } from './ExpenseForm';

export default function FilterBar({ filters, onFilterChange }) {
  const set = (k, v) => onFilterChange(p => ({ ...p, [k]: v }));

  const hasFilters = filters.category !== 'all' || filters.startDate || filters.endDate || filters.search;

  const inp = 'w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 hover:border-slate-300 transition-colors';

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Search item</label>
          <input type="text" placeholder="e.g. Yogurt…" value={filters.search || ''}
            onChange={e => set('search', e.target.value)} className={inp} />
        </div>

        {/* Category */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Category</label>
          <select value={filters.category} onChange={e => set('category', e.target.value)} className={inp}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* From */}
        <div className="flex-1 min-w-[130px]">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">From</label>
          <input type="date" value={filters.startDate} onChange={e => set('startDate', e.target.value)} className={inp} />
        </div>

        {/* To */}
        <div className="flex-1 min-w-[130px]">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">To</label>
          <input type="date" value={filters.endDate} onChange={e => set('endDate', e.target.value)} className={inp} />
        </div>

        {hasFilters && (
          <button onClick={() => onFilterChange({ category: 'all', startDate: '', endDate: '', search: '' })}
            className="px-4 py-2 text-sm text-indigo-600 font-medium border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-colors">
            Clear
          </button>
        )}
      </div>

      {hasFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.search && <Chip label={`"${filters.search}"`} />}
          {filters.category !== 'all' && <Chip label={filters.category} />}
          {filters.startDate && <Chip label={`From ${filters.startDate}`} />}
          {filters.endDate && <Chip label={`To ${filters.endDate}`} />}
        </div>
      )}
    </div>
  );
}

function Chip({ label }) {
  return (
    <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-1 rounded-full font-medium">
      {label}
    </span>
  );
}
