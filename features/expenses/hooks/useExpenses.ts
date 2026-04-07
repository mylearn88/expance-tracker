'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Expense, ExpenseFilters } from '@/types';

export const EXPENSES_KEY: QueryKey = ['expenses'];

// ── Fetcher ───────────────────────────────────────────────────────────────────
async function fetchExpenses(filters: ExpenseFilters = {}): Promise<Expense[]> {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'all')
    params.set('category', filters.category);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate)   params.set('endDate',   filters.endDate);
  if (filters.search)    params.set('search',    filters.search);

  const res = await fetch(`/api/expenses?${params}`);
  if (!res.ok) throw new Error('Failed to fetch expenses');
  const json = await res.json();
  return json.data as Expense[];
}

// ── Read ──────────────────────────────────────────────────────────────────────
export function useExpenses(filters: ExpenseFilters = {}) {
  return useQuery({
    queryKey: [...EXPENSES_KEY, filters],
    queryFn:  () => fetchExpenses(filters),
    staleTime: 30_000,
  });
}

// ── Create (optimistic) ───────────────────────────────────────────────────────
export function useAddExpense() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (body: Omit<Expense, '_id' | 'createdAt'>) => {
      const res = await fetch('/api/expenses', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Failed to add expense');
      return (await res.json()).data as Expense;
    },

    onMutate: async (newExpense) => {
      await qc.cancelQueries({ queryKey: EXPENSES_KEY });
      const prev = qc.getQueriesData<Expense[]>({ queryKey: EXPENSES_KEY });

      const optimistic: Expense = {
        ...newExpense,
        _id:       `temp_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      qc.setQueriesData<Expense[]>({ queryKey: EXPENSES_KEY }, (old) =>
        old ? [optimistic, ...old] : [optimistic]
      );
      return { prev };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueriesData({ queryKey: EXPENSES_KEY }, ctx.prev);
      toast.error('Failed to add expense');
    },

    onSuccess: () => toast.success('Expense added!'),

    onSettled: () => qc.invalidateQueries({ queryKey: EXPENSES_KEY }),
  });
}

// ── Update (optimistic) ───────────────────────────────────────────────────────
export function useUpdateExpense() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<Expense> & { id: string }) => {
      const res = await fetch(`/api/expenses/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Failed to update expense');
      return (await res.json()).data as Expense;
    },

    onMutate: async ({ id, ...updated }) => {
      await qc.cancelQueries({ queryKey: EXPENSES_KEY });
      const prev = qc.getQueriesData<Expense[]>({ queryKey: EXPENSES_KEY });

      qc.setQueriesData<Expense[]>({ queryKey: EXPENSES_KEY }, (old) =>
        old?.map((e) => (e._id === id ? { ...e, ...updated } : e))
      );
      return { prev };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueriesData({ queryKey: EXPENSES_KEY }, ctx.prev);
      toast.error('Failed to update expense');
    },

    onSuccess: () => toast.success('Expense updated'),

    onSettled: () => qc.invalidateQueries({ queryKey: EXPENSES_KEY }),
  });
}

// ── Delete (optimistic) ───────────────────────────────────────────────────────
export function useDeleteExpense() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete expense');
    },

    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: EXPENSES_KEY });
      const prev = qc.getQueriesData<Expense[]>({ queryKey: EXPENSES_KEY });

      qc.setQueriesData<Expense[]>({ queryKey: EXPENSES_KEY }, (old) =>
        old?.filter((e) => e._id !== id)
      );
      return { prev };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueriesData({ queryKey: EXPENSES_KEY }, ctx.prev);
      toast.error('Failed to delete expense');
    },

    onSuccess: () => toast.success('Expense deleted'),

    onSettled: () => qc.invalidateQueries({ queryKey: EXPENSES_KEY }),
  });
}
