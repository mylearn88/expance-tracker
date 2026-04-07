'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useExpenses } from './useExpenses';
import { useUIStore } from '@/store/ui';

function getThisMonthTotal(expenses: { date: string; items: { amount: number }[] }[]) {
  const now = new Date();
  return expenses
    .filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.items.reduce((s, i) => s + i.amount, 0), 0);
}

export function useBudgetNotification() {
  const { data: expenses = [] } = useExpenses();
  const budget = useUIStore((s) => s.monthlyBudget);
  const firedRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!expenses.length || !budget) return;
    const spent = getThisMonthTotal(expenses);
    const pct   = (spent / budget) * 100;
    const month = new Date().toISOString().slice(0, 7); // e.g. "2026-04"

    if (pct >= 100 && !firedRef.current[`${month}_100`]) {
      firedRef.current[`${month}_100`] = true;
      toast.error(`Budget exceeded! You've spent $${spent.toFixed(0)} of $${budget}/mo`, {
        duration: 6000,
        id: `budget_100_${month}`,
      });
    } else if (pct >= 80 && !firedRef.current[`${month}_80`]) {
      firedRef.current[`${month}_80`] = true;
      toast.warning(`80% of budget used — $${spent.toFixed(0)} of $${budget}/mo spent`, {
        duration: 5000,
        id: `budget_80_${month}`,
      });
    }
  }, [expenses, budget]);
}

export function useWeeklySummary() {
  const { data: expenses = [] } = useExpenses();
  const firedRef = useRef(false);

  useEffect(() => {
    if (firedRef.current || !expenses.length) return;

    // Show once per session on Mondays
    const day = new Date().getDay(); // 1 = Monday
    if (day !== 1) return;

    // Last 7 days total
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekTotal = expenses
      .filter((e) => new Date(e.date) >= cutoff)
      .reduce((s, e) => s + e.items.reduce((ss, i) => ss + i.amount, 0), 0);

    if (weekTotal > 0) {
      firedRef.current = true;
      toast.info(`Weekly summary: $${weekTotal.toFixed(2)} spent in the last 7 days`, {
        duration: 6000,
        id: 'weekly_summary',
      });
    }
  }, [expenses]);
}
