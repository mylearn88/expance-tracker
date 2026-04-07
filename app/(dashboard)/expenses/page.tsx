'use client';

import dynamic from 'next/dynamic';
import { Suspense, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useExpenses,
  useAddExpense,
  useUpdateExpense,
  useDeleteExpense,
} from '@/features/expenses/hooks/useExpenses';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { TableSkeleton } from '@/components/ui/Skeletons';
import { CATEGORIES } from '@/components/ExpenseForm';
import type { Expense } from '@/types';

const ExpenseForm = dynamic(() => import('@/components/ExpenseForm'), { ssr: false });

// ── Category icon map ─────────────────────────────────────────────────────────
const CAT_ICONS: Record<string, string> = {
  'Food & Dining': '🍔', Transportation: '🚗', Shopping: '🛍️',
  Entertainment: '🎬', Healthcare: '💊', Housing: '🏠',
  Utilities: '⚡', Education: '📚', Travel: '✈️', Other: '📦',
};

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.18 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600
                hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >✕</button>
          </div>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ExpensesPage() {
  const [category,  setCategory]  = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');
  const [search,    setSearch]    = useState('');
  const [selected,  setSelected]  = useState<Set<string>>(new Set());
  const [showAdd,   setShowAdd]   = useState(false);
  const [editing,   setEditing]   = useState<Expense | null>(null);

  const filters = useMemo(
    () => ({ category, startDate, endDate, search }),
    [category, startDate, endDate, search]
  );

  const { data: expenses = [], isLoading, isError } = useExpenses(filters);
  const addExpense    = useAddExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  // totals
  const totalAmount = useMemo(
    () => expenses.reduce((s, e) => s + e.items.reduce((ss, i) => ss + i.amount, 0), 0),
    [expenses]
  );

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected(selected.size === expenses.length ? new Set() : new Set(expenses.map((e) => e._id)));

  const bulkDelete = () => {
    selected.forEach((id) => deleteExpense.mutate(id));
    setSelected(new Set());
  };

  const handleAddSubmit = async (formData: Omit<Expense, '_id' | 'createdAt'>) => {
    await addExpense.mutateAsync(formData);
    setShowAdd(false);
  };

  const handleEditSubmit = async (formData: Omit<Expense, '_id' | 'createdAt'>) => {
    if (!editing) return;
    await updateExpense.mutateAsync({ id: editing._id, ...formData });
    setEditing(null);
  };

  const clearFilters = () => {
    setCategory('all');
    setStartDate('');
    setEndDate('');
    setSearch('');
  };
  const hasFilters = category !== 'all' || startDate || endDate || search;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Expenses</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isLoading ? 'Loading…' : `${expenses.length} transactions · $${totalAmount.toFixed(2)} total`}
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="btn-ripple bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold
            hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-1.5"
        >
          + Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <input
          type="text"
          placeholder="Search items…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-500 w-44"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-indigo-400/30" />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700
            bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-indigo-400/30" />
        {hasFilters && (
          <button onClick={clearFilters} className="text-sm text-slate-400 hover:text-slate-600 underline px-1">
            Clear
          </button>
        )}

        {/* Bulk actions */}
        <AnimatePresence>
          {selected.size > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={bulkDelete}
              className="ml-auto px-3 py-1.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100
                dark:bg-red-950/40 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800
                transition-colors flex items-center gap-1.5"
            >
              🗑 Delete {selected.size} selected
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Table */}
      <ErrorBoundary>
        <Suspense fallback={<TableSkeleton />}>
          {isError ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Failed to load expenses.</p>
            </div>
          ) : isLoading ? (
            <TableSkeleton />
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-950/50 rounded-2xl flex items-center justify-center text-4xl mb-6">
                💳
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">No expenses found</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-xs">
                {hasFilters ? 'Try adjusting your filters.' : 'Add your first expense to get started.'}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {/* Table head */}
              <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 items-center px-5 py-3
                border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <input
                  type="checkbox"
                  checked={selected.size === expenses.length && expenses.length > 0}
                  onChange={toggleAll}
                  className="accent-indigo-600"
                />
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Description
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Category
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Date
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                  Amount
                </span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <AnimatePresence initial={false}>
                  {expenses.map((expense) => {
                    const total = expense.items.reduce((s, i) => s + i.amount, 0);
                    const icon  = CAT_ICONS[expense.category] ?? '📦';
                    const isChecked = selected.has(expense._id);
                    return (
                      <motion.div
                        key={expense._id}
                        layout
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 items-center px-5 py-3.5
                          hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer
                          ${isChecked ? 'bg-indigo-50/60 dark:bg-indigo-950/20' : ''}`}
                        onClick={() => toggleSelect(expense._id)}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(expense._id)}
                          onClick={(e) => e.stopPropagation()}
                          className="accent-indigo-600"
                        />
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xl shrink-0">{icon}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                              {expense.items.map((i) => i.name).join(', ')}
                            </p>
                            {expense.note && (
                              <p className="text-xs text-slate-400 truncate">{expense.note}</p>
                            )}
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800
                          text-slate-600 dark:text-slate-400 font-medium whitespace-nowrap">
                          {expense.category}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {new Date(expense.date).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </span>
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            ${total.toFixed(2)}
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); setEditing(expense); }}
                            className="w-7 h-7 flex items-center justify-center text-slate-400
                              hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40
                              rounded-lg transition-colors text-xs"
                          >✏️</button>
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteExpense.mutate(expense._id); }}
                            className="w-7 h-7 flex items-center justify-center text-slate-400
                              hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40
                              rounded-lg transition-colors text-xs"
                          >🗑</button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800
                bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                <span className="text-xs text-slate-400">{expenses.length} records</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Total: ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </Suspense>
      </ErrorBoundary>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <Modal title="Add Expense" onClose={() => setShowAdd(false)}>
            <ExpenseForm
              onSubmit={handleAddSubmit}
              submitLabel={addExpense.isPending ? 'Adding…' : 'Add Expense'}
              disabled={addExpense.isPending}
            />
          </Modal>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editing && (
          <Modal title="Edit Expense" onClose={() => setEditing(null)}>
            <ExpenseForm
              initialData={editing}
              onSubmit={handleEditSubmit}
              submitLabel={updateExpense.isPending ? 'Updating…' : 'Update Expense'}
              disabled={updateExpense.isPending}
            />
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
