'use client';

import dynamic from 'next/dynamic';
import { useBudgetNotification, useWeeklySummary } from '@/features/expenses/hooks/useNotifications';

const OnboardingWizard = dynamic(() => import('@/components/onboarding/OnboardingWizard'), { ssr: false });

function NotificationRunner() {
  useBudgetNotification();
  useWeeklySummary();
  return null;
}

export default function DashboardProviders() {
  return (
    <>
      <OnboardingWizard />
      <NotificationRunner />
    </>
  );
}
