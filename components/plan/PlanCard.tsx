'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useUpdatePlan, useDeletePlan } from '@/features/plan/hooks/usePlans';
import type { Plan } from '@/features/plan/hooks/usePlans';
import type { Expense } from '@/types';

interface Props {
  plan: Plan;
  expenses: Expense[];
  onEdit: (plan: Plan) => void;
}

const TYPE_META: Record<string, { icon: string; gradient: string }> = {
  Trip:     { icon: '✈️', gradient: 'from-sky-500 to-cyan-500' },
  Event:    { icon: '🎉', gradient: 'from-purple-500 to-pink-500' },
  Purchase: { icon: '🛒', gradient: 'from-amber-500 to-orange-500' },
  Monthly:  { icon: '📅', gradient: 'from-indigo-500 to-violet-500' },
};

const CAT_ICON: Record<string, string> = {
  'Food & Dining': '🍔', Transportation: '🚗', Shopping: '🛍️',
  Entertainment: '🎬', Healthcare: '💊', Housing: '🏠',
  Utilities: '⚡', Education: '📚', Travel: '🗺️', Other: '📦',
};

const STATUS_STYLE: Record<string, string> = {
  draft:     'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
  active:    'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
  completed: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400',
};

function bar(pct: number) {
  if (pct >= 100) return 'bg-red-500';
  if (pct >= 80)  return 'bg-amber-400';
  return 'bg-emerald-500';
}

export default function PlanCard({ plan, expenses, onEdit }: Props) {
  const updatePlan = useUpdatePlan();
  const deletePlan = useDeletePlan();
  const [expanded, setExpanded] = useState(false);

  const meta = TYPE_META[plan.type] ?? TYPE_META.Monthly;

  // ── Spending calc: filter expenses inside plan's date window ────────────────
  const { totalSpent, byCategory, daysElapsed, daysLeft } = useMemo(() => {
    const start = new Date(plan.startDate);
    const end   = new Date(start);
    end.setDate(end.getDate() + plan.duration);
    const now = new Date();

    const daysElapsed = Math.min(
      Math.max(Math.floor((now.getTime() - start.getTime()) / 86_400_000), 0),
      plan.duration
    );
    const daysLeft = Math.max(plan.duration - daysElapsed, 0);

    const relevant = expenses.filter((e) => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });

    let totalSpent = 0;
    const byCategory: Record<string, number> = {};
    for (const e of relevant) {
      const amt = e.items.reduce((s, i) => s + i.amount, 0);
      totalSpent += amt;
      byCategory[e.category] = (byCategory[e.category] ?? 0) + amt;
    }

    return { totalSpent, byCategory, daysElapsed, daysLeft };
  }, [expenses, plan]);

  const totalPct = Math.min((totalSpent / plan.totalBudget) * 100, 100);
  const remaining = Math.max(plan.totalBudget - totalSpent, 0);

  const setStatus = async (status: 'draft' | 'active' | 'completed') => {
    await updatePlan.mutateAsync({ id: plan._id, status });
  };

  const handleDelete = () => {
    if (!confirm(`Delete plan "${plan.title}"?`)) return;
    deletePlan.mutate(plan._id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden card-lift"
    >
      {/* Header gradient */}
      <div className={`bg-gradient-to-r ${meta.gradient} p-4`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-2xl shrink-0">
              {meta.icon}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white leading-tight truncate">{plan.title}</p>
              <p className="text-white/70 text-xs mt-0.5">
                {plan.duration}d · {plan.currency ?? 'PKR'} {plan.totalBudget.toLocaleString()}
                {plan.city && ` · ${plan.city}`}
              </p>
            </div>
          </div>
          <span className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[plan.status]}`}>
            {plan.status}
          </span>
        </div>

        {/* Overall progress bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-white/80 mb-1">
            <span>Spent: PKR {totalSpent.toFixed(0)}</span>
            <span>{totalPct.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className={`h-2 rounded-full ${bar(totalPct)}`}
              initial={{ width: 0 }}
              animate={{ width: `${totalPct}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl py-2">
            <p className="text-xs text-slate-400">Daily</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              PKR {plan.dailyAllowance.toFixed(0)}
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl py-2">
            <p className="text-xs text-slate-400">Remaining</p>
            <p className={`text-sm font-bold ${remaining === 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
              PKR {remaining.toFixed(0)}
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl py-2">
            <p className="text-xs text-slate-400">Days left</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{daysLeft}</p>
          </div>
        </div>

        {/* Category splits — collapsible */}
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          <span>Category Breakdown</span>
          <span>{expanded ? '▲' : '▼'}</span>
        </button>

        <AnimCollapse open={expanded}>
          <div className="space-y-2 pt-1">
            {plan.splits.map((sp) => {
              const spent = byCategory[sp.category] ?? 0;
              const limit = sp.dailyLimit * plan.duration;   // total budget for this category
              const pct   = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
              return (
                <div key={sp.category}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm">{CAT_ICON[sp.category] ?? '📦'}</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 flex-1">{sp.category}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      PKR {spent.toFixed(0)} <span className="font-normal text-slate-400">/ {limit.toFixed(0)}</span>
                    </span>
                    {pct >= 100 && <span className="text-xs text-red-500 font-bold">!</span>}
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-1.5 rounded-full ${bar(pct)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </AnimCollapse>

        {/* Actions */}
        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          {plan.status !== 'active' && (
            <button
              onClick={() => setStatus('active')}
              className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
            >
              🚀 Activate
            </button>
          )}
          {plan.status === 'active' && (
            <button
              onClick={() => { if (confirm('Mark as completed?')) setStatus('completed'); }}
              className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              ✓ Complete
            </button>
          )}
          <button
            onClick={() => onEdit(plan)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            ✏️ Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-500 hover:border-red-200 text-xs font-semibold transition-colors"
          >
            🗑
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Animated collapse ─────────────────────────────────────────────────────────
function AnimCollapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      initial={false}
      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
}
