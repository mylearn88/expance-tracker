'use client';

import { useMemo } from 'react';
import { useExpenses } from '@/features/expenses/hooks/useExpenses';
import {
  calcKPIs,
  monthlyTrend,
  categoryTotals,
  monthVsLastMonth,
  dailySpend,
  generateInsights,
  monthlyComparison,
} from '@/lib/analytics';
import type { ExpenseFilters } from '@/types';

export function useAnalytics(filters: ExpenseFilters = {}) {
  const query = useExpenses(filters);
  const expenses = query.data ?? [];

  const kpis       = useMemo(() => calcKPIs(expenses),          [expenses]);
  const trend      = useMemo(() => monthlyTrend(expenses),      [expenses]);
  const catDonut   = useMemo(() => categoryTotals(expenses),    [expenses]);
  const barData    = useMemo(() => monthVsLastMonth(expenses),  [expenses]);
  const areaData   = useMemo(() => dailySpend(expenses, 30),    [expenses]);
  const insights   = useMemo(() => generateInsights(expenses),  [expenses]);
  const comparison = useMemo(() => monthlyComparison(expenses), [expenses]);

  return {
    ...query,
    expenses,
    kpis,
    trend,
    catDonut,
    barData,
    areaData,
    insights,
    comparison,
  };
}
