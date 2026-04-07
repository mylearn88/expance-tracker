'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Split {
  category:   string;
  percentage: number;
  dailyLimit: number;
}

export type PlanType   = 'Trip' | 'Event' | 'Purchase' | 'Monthly';
export type PlanStatus = 'draft' | 'active' | 'completed';

export interface Plan {
  _id:            string;
  userId:         string;
  title:          string;
  totalBudget:    number;
  duration:       number;
  type:           PlanType;
  city:           string;
  status:         PlanStatus;
  dailyAllowance: number;
  splits:         Split[];
  startDate:      string;
  createdAt:      string;
}

export type PlanInput = Omit<Plan, '_id' | 'userId' | 'createdAt'>;

export const PLANS_KEY = ['plans'] as const;

// ── Fetchers ──────────────────────────────────────────────────────────────────
async function fetchPlans(): Promise<Plan[]> {
  const res = await fetch('/api/plans');
  if (!res.ok) throw new Error('Failed to fetch plans');
  return (await res.json()).data as Plan[];
}

// ── Hooks ─────────────────────────────────────────────────────────────────────
export function usePlans() {
  return useQuery({ queryKey: PLANS_KEY, queryFn: fetchPlans, staleTime: 30_000 });
}

export function useCreatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: PlanInput) => {
      const res = await fetch('/api/plans', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? 'Failed to create plan');
      return json.data as Plan;
    },
    onSuccess: () => { toast.success('Plan created!'); qc.invalidateQueries({ queryKey: PLANS_KEY }); },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: Partial<Plan> & { id: string }) => {
      const res = await fetch(`/api/plans/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? 'Failed to update plan');
      return json.data as Plan;
    },
    onSuccess: () => { toast.success('Plan updated'); qc.invalidateQueries({ queryKey: PLANS_KEY }); },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeletePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/plans/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete plan');
    },
    onSuccess: () => { toast.success('Plan deleted'); qc.invalidateQueries({ queryKey: PLANS_KEY }); },
    onError:   () => toast.error('Failed to delete plan'),
  });
}
