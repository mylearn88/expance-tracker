'use client';

import { motion } from 'framer-motion';

export default function SettingsPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your account and preferences
          </p>
        </div>
        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold rounded-full">
          Coming in D5
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-4xl mb-6">
          ⚙️
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-xs">
          Profile, notification preferences, budget configuration, and connected accounts — arriving in Deliverable 5.
        </p>
      </motion.div>
    </div>
  );
}
