'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store/ui';

const ALL_CATEGORIES = [
  { label: 'Food & Dining',   icon: '🍔' },
  { label: 'Transportation',  icon: '🚗' },
  { label: 'Shopping',        icon: '🛍️' },
  { label: 'Entertainment',   icon: '🎬' },
  { label: 'Healthcare',      icon: '💊' },
  { label: 'Housing',         icon: '🏠' },
  { label: 'Utilities',       icon: '⚡' },
  { label: 'Education',       icon: '📚' },
  { label: 'Travel',          icon: '✈️' },
  { label: 'Other',           icon: '📦' },
];

const STEPS = ['Budget', 'Categories', 'Ready'];

export default function OnboardingWizard() {
  const { onboardingDone, completeOnboarding } = useUIStore();
  const [step, setStep]         = useState(0);
  const [budget, setBudget]     = useState('2000');
  const [selected, setSelected] = useState<string[]>([]);

  if (onboardingDone) return null;

  const toggle = (cat: string) =>
    setSelected((p) => p.includes(cat) ? p.filter((c) => c !== cat) : [...p, cat]);

  const finish = () =>
    completeOnboarding(parseFloat(budget) || 2000, selected.length ? selected : ALL_CATEGORIES.map((c) => c.label));

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        {/* Progress bar */}
        <div className="h-1 bg-slate-100 dark:bg-slate-800">
          <motion.div
            className="h-1 bg-indigo-500"
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="p-8">
          {/* Steps indicator */}
          <div className="flex items-center gap-2 mb-8">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  i <= step ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>{i + 1}</div>
                {i < STEPS.length - 1 && (
                  <div className={`h-px w-8 transition-colors ${i < step ? 'bg-indigo-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
                )}
              </div>
            ))}
            <span className="ml-auto text-xs text-slate-400">{step + 1} / {STEPS.length}</span>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 0 — Budget */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-4xl mb-4">💰</div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Set your monthly budget</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">We'll alert you when you're getting close.</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">$</span>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="2000"
                    className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700
                      dark:bg-slate-800 dark:text-white text-lg font-semibold focus:outline-none
                      focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div className="flex gap-2 mt-3">
                  {[1000, 2000, 5000].map((v) => (
                    <button key={v} onClick={() => setBudget(String(v))}
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                        budget === String(v)
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                      }`}>
                      ${v.toLocaleString()}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 1 — Categories */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-4xl mb-4">🏷️</div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Pick your categories</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Select what you spend on. You can change this later.</p>
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {ALL_CATEGORIES.map(({ label, icon }) => {
                    const active = selected.includes(label);
                    return (
                      <button key={label} onClick={() => toggle(label)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          active
                            ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}>
                        <span>{icon}</span> {label}
                        {active && <span className="ml-auto text-indigo-500 text-xs">✓</span>}
                      </button>
                    );
                  })}
                </div>
                {selected.length === 0 && (
                  <p className="text-xs text-slate-400 mt-2 text-center">All categories selected by default</p>
                )}
              </motion.div>
            )}

            {/* Step 2 — Ready */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="text-center">
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
                  className="w-20 h-20 bg-green-100 dark:bg-green-950/40 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-6"
                >
                  🚀
                </motion.div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">You're all set!</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  Budget: <strong className="text-slate-700 dark:text-slate-200">${parseFloat(budget || '2000').toLocaleString()}/mo</strong>
                  {' · '}
                  {selected.length ? selected.length : 'All'} categories tracked
                </p>
                <p className="text-xs text-slate-400">Start adding expenses to see your analytics come to life.</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer buttons */}
          <div className="flex gap-3 mt-8">
            {step > 0 && step < 2 && (
              <button onClick={() => setStep((s) => s - 1)}
                className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700
                  text-slate-600 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50
                  dark:hover:bg-slate-800 transition-colors">
                Back
              </button>
            )}
            {step < 2 ? (
              <button onClick={() => setStep((s) => s + 1)}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white
                  text-sm font-semibold transition-colors">
                Continue →
              </button>
            ) : (
              <button onClick={finish}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white
                  text-sm font-semibold transition-colors">
                Start tracking 🎉
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
