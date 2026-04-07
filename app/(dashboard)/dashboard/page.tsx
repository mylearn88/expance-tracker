'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence } from 'framer-motion';
import { Suspense, useState } from 'react';
import {
  useExpenses,
  useAddExpense,
  useUpdateExpense,
  useDeleteExpense,
} from '@/features/expenses/hooks/useExpenses';
import { usePlans } from '@/features/plan/hooks/usePlans';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { SummaryCardsSkeleton, ExpenseListSkeleton } from '@/components/ui/Skeletons';
import type { Expense, ExpenseFilters } from '@/types';
import type { Plan } from '@/features/plan/hooks/usePlans';

// ── Dynamic imports ───────────────────────────────────────────────────────────
const SummaryCards      = dynamic(() => import('@/components/SummaryCards'),                { loading: () => <SummaryCardsSkeleton />, ssr: false });
const FilterBar         = dynamic(() => import('@/components/FilterBar'),                   { ssr: false });
const ExpenseList       = dynamic(() => import('@/components/ExpenseList'),                 { loading: () => <ExpenseListSkeleton />, ssr: false });
const ExpenseForm       = dynamic(() => import('@/components/ExpenseForm'),                 { ssr: false });
const PlanCard          = dynamic(() => import('@/components/plan/PlanCard'),               { ssr: false });
const CreatePlanWizard  = dynamic(() => import('@/components/plan/CreatePlanWizard'),       { ssr: false });

// ── Modal shell ───────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
            <button onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">✕</button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Skeleton for plan cards ───────────────────────────────────────────────────
function PlanCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-pulse">
      <div className="h-24 bg-slate-200 dark:bg-slate-700" />
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[0,1,2].map(i => <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-full" />
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [filters, setFilters]           = useState<ExpenseFilters>({ category: 'all', startDate: '', endDate: '', search: '' });
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editingPlan,    setEditingPlan]    = useState<Plan | null>(null);
  const [showAdd,       setShowAdd]      = useState(false);
  const [showEdit,      setShowEdit]     = useState(false);
  const [showPlanWizard, setShowPlanWizard] = useState(false);

  const { data: expenses = [], isLoading }        = useExpenses(filters);
  const { data: plans   = [], isLoading: planLoading } = usePlans();

  const addExpense    = useAddExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  const activePlans = plans.filter((p) => p.status === 'active');
  const otherPlans  = plans.filter((p) => p.status !== 'active');

  const handleAddSubmit = async (formData: Omit<Expense, '_id' | 'createdAt'>) => {
    await addExpense.mutateAsync(formData);
    setShowAdd(false);
  };

  const handleEditSubmit = async (formData: Omit<Expense, '_id' | 'createdAt'>) => {
    if (!editingExpense) return;
    await updateExpense.mutateAsync({ id: editingExpense._id, ...formData });
    setShowEdit(false);
    setEditingExpense(null);
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {activePlans.length > 0
              ? `${activePlans.length} active plan${activePlans.length > 1 ? 's' : ''}`
              : 'Track and manage your expenses'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setEditingPlan(null); setShowPlanWizard(true); }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200
              dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold
              hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            📋 New Plan
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="btn-ripple bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold
              hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm flex items-center gap-1.5"
          >
            + Add Expense
          </button>
        </div>
      </div>

      <ErrorBoundary>
        {/* ── Active Plans ── */}
        {(planLoading || activePlans.length > 0) && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Active Plans
            </h2>
            {planLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PlanCardSkeleton /><PlanCardSkeleton />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activePlans.map((plan) => (
                  <PlanCard
                    key={plan._id}
                    plan={plan}
                    expenses={expenses}
                    onEdit={(p) => { setEditingPlan(p); setShowPlanWizard(true); }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Draft / Completed Plans ── */}
        {!planLoading && otherPlans.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Other Plans
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherPlans.map((plan) => (
                <PlanCard
                  key={plan._id}
                  plan={plan}
                  expenses={expenses}
                  onEdit={(p) => { setEditingPlan(p); setShowPlanWizard(true); }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── No plans CTA ── */}
        {!planLoading && plans.length === 0 && !isLoading && expenses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center mb-6">
            <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-950/50 rounded-3xl flex items-center justify-center text-5xl mb-5">
              📋
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Start with a plan</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-xs">
              Create a budget plan to set daily and monthly limits per category, then track spending against it.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setEditingPlan(null); setShowPlanWizard(true); }}
                className="btn-ripple bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5
                  rounded-xl text-sm font-semibold transition-colors shadow-sm"
              >
                📋 Create a Plan
              </button>
              <button
                onClick={() => setShowAdd(true)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
                  text-slate-600 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50
                  dark:hover:bg-slate-800 transition-colors"
              >
                + Add Expense
              </button>
            </div>
          </div>
        )}

        {/* ── Expense section (always shown when expenses exist) ── */}
        {(isLoading || expenses.length > 0) && (
          <div>
            <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Recent Expenses
            </h2>
            <div className="space-y-4">
              <Suspense fallback={<SummaryCardsSkeleton />}>
                <SummaryCards expenses={expenses} loading={isLoading} />
              </Suspense>
              <Suspense fallback={null}>
                <FilterBar filters={filters} onFilterChange={setFilters} />
              </Suspense>
              <Suspense fallback={<ExpenseListSkeleton />}>
                <ExpenseList
                  expenses={expenses}
                  loading={isLoading}
                  onDelete={(id: string) => deleteExpense.mutate(id)}
                  onEdit={(expense: Expense) => { setEditingExpense(expense); setShowEdit(true); }}
                />
              </Suspense>
            </div>
          </div>
        )}
      </ErrorBoundary>

      {/* Add Expense Modal */}
      {showAdd && (
        <Modal title="Add Expense" onClose={() => setShowAdd(false)}>
          <ExpenseForm
            onSubmit={handleAddSubmit}
            submitLabel={addExpense.isPending ? 'Adding…' : 'Add Expense'}
            disabled={addExpense.isPending}
          />
        </Modal>
      )}

      {/* Edit Expense Modal */}
      {showEdit && editingExpense && (
        <Modal title="Edit Expense" onClose={() => { setShowEdit(false); setEditingExpense(null); }}>
          <ExpenseForm
            initialData={editingExpense}
            onSubmit={handleEditSubmit}
            submitLabel={updateExpense.isPending ? 'Updating…' : 'Update Expense'}
            disabled={updateExpense.isPending}
          />
        </Modal>
      )}

      {/* Plan Wizard */}
      <AnimatePresence>
        {showPlanWizard && (
          <CreatePlanWizard
            existing={editingPlan}
            onClose={() => { setShowPlanWizard(false); setEditingPlan(null); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
