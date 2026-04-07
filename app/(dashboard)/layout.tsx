import type { ReactNode } from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import DashboardProviders from '@/components/layout/DashboardProviders';

export default function DashboardGroupLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell>
      <DashboardProviders />
      {children}
    </DashboardShell>
  );
}
