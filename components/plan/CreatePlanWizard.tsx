'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreatePlan, useUpdatePlan } from '@/features/plan/hooks/usePlans';
import type { Plan, Split, PlanType, PlanStatus } from '@/features/plan/hooks/usePlans';

// ── Constants ─────────────────────────────────────────────────────────────────
const PLAN_TYPES: { label: PlanType; icon: string; color: string }[] = [
  { label: 'Trip',     icon: '✈️',  color: 'bg-sky-100 dark:bg-sky-950/40 border-sky-400 text-sky-700 dark:text-sky-300' },
  { label: 'Event',    icon: '🎉',  color: 'bg-purple-100 dark:bg-purple-950/40 border-purple-400 text-purple-700 dark:text-purple-300' },
  { label: 'Purchase', icon: '🛒',  color: 'bg-amber-100 dark:bg-amber-950/40 border-amber-400 text-amber-700 dark:text-amber-300' },
  { label: 'Monthly',  icon: '📅',  color: 'bg-emerald-100 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300' },
];

const ALL_CATEGORIES = [
  { label: 'Food & Dining',  icon: '🍔', defaultPct: 40 },
  { label: 'Transportation', icon: '🚗', defaultPct: 30 },
  { label: 'Shopping',       icon: '🛍️', defaultPct: 0  },
  { label: 'Entertainment',  icon: '🎬', defaultPct: 0  },
  { label: 'Healthcare',     icon: '💊', defaultPct: 0  },
  { label: 'Housing',        icon: '🏠', defaultPct: 0  },
  { label: 'Utilities',      icon: '⚡', defaultPct: 0  },
  { label: 'Education',      icon: '📚', defaultPct: 0  },
  { label: 'Travel',         icon: '🗺️', defaultPct: 0  },
  { label: 'Other',          icon: '📦', defaultPct: 30 },
];

const CAT_ICON: Record<string, string> = Object.fromEntries(
  ALL_CATEGORIES.map((c) => [c.label, c.icon])
);

const DEFAULT_SPLITS = ALL_CATEGORIES.filter((c) => c.defaultPct > 0).map((c) => ({
  category: c.label, percentage: c.defaultPct, dailyLimit: 0,
}));

// ── Helpers ───────────────────────────────────────────────────────────────────
function computeSplits(splits: Split[], totalBudget: number, duration: number): Split[] {
  return splits.map((s) => ({
    ...s,
    dailyLimit: parseFloat(((totalBudget * s.percentage) / 100 / duration).toFixed(2)),
  }));
}

function totalPct(splits: Split[]) {
  return splits.reduce((s, sp) => s + sp.percentage, 0);
}

// ── Step indicator ─────────────────────────────────────────────────────────────
function StepDot({ n, active, done }: { n: number; active: boolean; done: boolean }) {
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
      done   ? 'bg-indigo-600 border-indigo-600 text-white' :
      active ? 'bg-white dark:bg-slate-900 border-indigo-600 text-indigo-600' :
               'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
    }`}>
      {done ? '✓' : n}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
interface Props {
  existing?: Plan | null;
  onClose: () => void;
}

export default function CreatePlanWizard({ existing, onClose }: Props) {
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();

  // Step 0: Basic info
  const [title,     setTitle]     = useState(existing?.title ?? '');
  const [budget,    setBudget]    = useState(String(existing?.totalBudget ?? ''));
  const [duration,  setDuration]  = useState(String(existing?.duration   ?? ''));
  const [planType,  setPlanType]  = useState<PlanType>(existing?.type ?? 'Monthly');
  const [city,      setCity]      = useState(existing?.city ?? '');
  const [startDate, setStartDate] = useState(
    existing?.startDate
      ? new Date(existing.startDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<PlanStatus>(existing?.status ?? 'active');

  // Step 1: Splits
  const [splits, setSplits] = useState<Split[]>(
    existing?.splits?.length
      ? existing.splits
      : DEFAULT_SPLITS
  );

  const [step, setStep] = useState(0);

  // ── Derived ────────────────────────────────────────────────────────────────
  const budgetNum   = parseFloat(budget)   || 0;
  const durationNum = parseInt(duration)   || 1;
  const dailyAllow  = budgetNum / durationNum;
  const pctTotal    = totalPct(splits);
  const pctOk       = pctTotal === 100;

  const computedSplits = computeSplits(splits, budgetNum, durationNum);

  // ── Slider change ──────────────────────────────────────────────────────────
  const handleSlider = useCallback((idx: number, val: number) => {
    setSplits((prev) => {
      const next = prev.map((s, i) => i === idx ? { ...s, percentage: val } : s);
      return next;
    });
  }, []);

  // Auto-balance: distribute remaining evenly across non-locked
  const autoBalance = () => {
    const each = Math.floor(100 / splits.length);
    const rem  = 100 - each * splits.length;
    setSplits((prev) =>
      prev.map((s, i) => ({ ...s, percentage: each + (i === 0 ? rem : 0) }))
    );
  };

  // Add category
  const addCategory = (cat: string) => {
    if (splits.find((s) => s.category === cat)) return;
    setSplits((prev) => [...prev, { category: cat, percentage: 0, dailyLimit: 0 }]);
  };

  // Remove category
  const removeCategory = (cat: string) => {
    if (splits.length <= 1) return;
    setSplits((prev) => prev.filter((s) => s.category !== cat));
  };

  // ── Step 0 validation ──────────────────────────────────────────────────────
  const step0Valid = title.trim() && budgetNum > 0 && durationNum > 0;

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!pctOk || !step0Valid) return;
    const payload = {
      title:          title.trim(),
      totalBudget:    budgetNum,
      duration:       durationNum,
      type:           planType,
      city:           city.trim(),
      status,
      dailyAllowance: dailyAllow,
      splits:         computedSplits,
      startDate:      new Date(startDate).toISOString(),
    };
    if (existing) {
      await updatePlan.mutateAsync({ id: existing._id, ...payload });
    } else {
      await createPlan.mutateAsync(payload);
    }
    onClose();
  };

  const isPending = createPlan.isPending || updatePlan.isPending;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg flex flex-col"
        style={{ maxHeight: '90vh' }}
      >
        {/* Progress bar */}
        <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-t-3xl overflow-hidden">
          <motion.div
            className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500"
            animate={{ width: `${((step + 1) / 3) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="flex items-center gap-2">
                <StepDot n={n + 1} active={step === n} done={step > n} />
                {n < 2 && <div className={`w-8 h-px ${step > n ? 'bg-indigo-400' : 'bg-slate-200 dark:bg-slate-700'}`} />}
              </div>
            ))}
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            ✕
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="overflow-y-auto flex-1 px-6 pb-2">
          <AnimatePresence mode="wait">

            {/* ── Step 0: Basic Info ── */}
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Plan Details</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Give your budget plan a name and set the basics.</p>
                </div>

                {/* Plan type */}
                <div>
                  <label className="label-xs">Plan Type</label>
                  <div className="grid grid-cols-4 gap-2 mt-1.5">
                    {PLAN_TYPES.map(({ label, icon, color }) => (
                      <button key={label} type="button" onClick={() => setPlanType(label)}
                        className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${
                          planType === label ? color : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300'
                        }`}>
                        <span className="text-lg">{icon}</span>{label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="label-xs">Title *</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Lahore Trip, Eid Budget…"
                    className="field mt-1.5" />
                </div>

                {/* Budget + Duration */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-xs">Total Budget (PKR) *</label>
                    <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)}
                      placeholder="10000" min="1"
                      className="field mt-1.5" />
                  </div>
                  <div>
                    <label className="label-xs">Duration (days) *</label>
                    <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)}
                      placeholder="7" min="1"
                      className="field mt-1.5" />
                  </div>
                </div>

                {/* Daily allowance preview */}
                {budgetNum > 0 && durationNum > 0 && (
                  <div className="bg-indigo-50 dark:bg-indigo-950/30 rounded-xl px-4 py-3 flex items-center justify-between">
                    <span className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">Daily allowance</span>
                    <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      PKR {dailyAllow.toFixed(0)}
                    </span>
                  </div>
                )}

                {/* Start date + City */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-xs">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                      className="field mt-1.5" />
                  </div>
                  <div>
                    <label className="label-xs">City / Location</label>
                    <input value={city} onChange={(e) => setCity(e.target.value)}
                      placeholder="Karachi, Lahore…"
                      className="field mt-1.5" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 1: Split Budget ── */}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Split Budget</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Allocate your daily allowance of <strong className="text-slate-700 dark:text-slate-200">PKR {dailyAllow.toFixed(0)}</strong> across categories.
                  </p>
                </div>

                {/* Total indicator */}
                <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${
                  pctOk
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800'
                }`}>
                  <span className={`text-sm font-semibold ${pctOk ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600 dark:text-red-400'}`}>
                    {pctOk ? '✓ Total is 100%' : `Total: ${pctTotal}% — must equal 100%`}
                  </span>
                  <button type="button" onClick={autoBalance}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Auto-balance
                  </button>
                </div>

                {/* Sliders */}
                <div className="space-y-3">
                  {splits.map((sp, idx) => {
                    const daily = (budgetNum * sp.percentage / 100 / durationNum);
                    return (
                      <div key={sp.category} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-base">{CAT_ICON[sp.category] ?? '📦'}</span>
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex-1">{sp.category}</span>
                          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 w-10 text-right">{sp.percentage}%</span>
                          <button type="button" onClick={() => removeCategory(sp.category)}
                            className="w-6 h-6 flex items-center justify-center text-slate-300 hover:text-red-400 transition-colors text-xs rounded">
                            ✕
                          </button>
                        </div>
                        <input
                          type="range" min="0" max="100" step="1"
                          value={sp.percentage}
                          onChange={(e) => handleSlider(idx, parseInt(e.target.value))}
                          className="w-full accent-indigo-600 h-1.5 rounded-full"
                        />
                        <p className="text-xs text-slate-400 mt-1.5">
                          PKR {daily.toFixed(0)}/day · PKR {(budgetNum * sp.percentage / 100).toFixed(0)} total
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Add category */}
                <div>
                  <p className="label-xs mb-1.5">Add Category</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_CATEGORIES.filter((c) => !splits.find((s) => s.category === c.label)).map((c) => (
                      <button key={c.label} type="button" onClick={() => addCategory(c.label)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700
                          text-xs font-medium text-slate-600 dark:text-slate-400 hover:border-indigo-400 hover:text-indigo-600 transition-colors">
                        {c.icon} {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Review ── */}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Review & Save</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Confirm your plan before saving.</p>
                </div>

                {/* Summary card */}
                <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-5 text-white">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-lg leading-tight">{title}</p>
                      <p className="text-indigo-200 text-sm mt-0.5">
                        {PLAN_TYPES.find((t) => t.label === planType)?.icon} {planType}
                        {city && ` · ${city}`}
                      </p>
                    </div>
                    <span className="bg-white/20 rounded-lg px-2.5 py-1 text-xs font-semibold">
                      {duration} days
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="bg-white/10 rounded-xl px-3 py-2.5 text-center">
                      <p className="text-indigo-200 text-xs">Total Budget</p>
                      <p className="font-bold text-xl mt-0.5">PKR {budgetNum.toLocaleString()}</p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-3 py-2.5 text-center">
                      <p className="text-indigo-200 text-xs">Daily Allowance</p>
                      <p className="font-bold text-xl mt-0.5">PKR {dailyAllow.toFixed(0)}</p>
                    </div>
                  </div>
                </div>

                {/* Splits summary */}
                <div className="space-y-2">
                  {computedSplits.map((sp) => (
                    <div key={sp.category} className="flex items-center gap-3">
                      <span className="text-sm">{CAT_ICON[sp.category] ?? '📦'}</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{sp.category}</span>
                      <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${sp.percentage}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 w-10 text-right">{sp.percentage}%</span>
                      <span className="text-xs text-slate-500 w-24 text-right">PKR {sp.dailyLimit.toFixed(0)}/day</span>
                    </div>
                  ))}
                </div>

                {/* Status toggle */}
                <div>
                  <label className="label-xs mb-1.5">Save as</label>
                  <div className="flex gap-2">
                    {(['active', 'draft'] as PlanStatus[]).map((s) => (
                      <button key={s} type="button" onClick={() => setStatus(s)}
                        className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${
                          status === s
                            ? s === 'active'
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 border-slate-400 text-slate-700 dark:text-slate-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:border-slate-300'
                        }`}>
                        {s === 'active' ? '🚀 Activate Now' : '📝 Save as Draft'}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              ← Back
            </button>
          ) : (
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Cancel
            </button>
          )}

          {step < 2 ? (
            <button type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 ? !step0Valid : !pctOk}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-50">
              Continue →
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={isPending || !pctOk}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-60">
              {isPending ? 'Saving…' : existing ? 'Update Plan' : `Create Plan`}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
