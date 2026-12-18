'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserMinus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface OffboardingItem {
  id: string;
  lastWorkingDay: string;
  status: string;
  assetReturned: boolean;
  employee: { firstName: string; lastName: string; employeeCode: string };
}

export default function OffboardingPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['offboarding'],
    queryFn: () => apiFetch<OffboardingItem[]>('/offboarding'),
    enabled: !!user,
  });

  const columns: Column<OffboardingItem>[] = [
    {
      key: 'emp',
      header: 'Employee',
      render: (o) => `${o.employee.firstName} ${o.employee.lastName} (${o.employee.employeeCode})`,
    },
    { key: 'lwd', header: 'Last Working Day', render: (o) => formatDate(o.lastWorkingDay) },
    {
      key: 'asset',
      header: 'Assets Returned',
      render: (o) => <Badge variant={o.assetReturned ? 'success' : 'warning'}>{o.assetReturned ? 'Yes' : 'Pending'}</Badge>,
    },
    { key: 'status', header: 'Status', render: (o) => <Badge variant="info">{o.status}</Badge> },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Offboarding</h1>
          <p className="text-sm text-slate-500">Exit checklists, asset return, and final settlement</p>
        </div>
        <Card>
          <CardHeader title="Exit Workflows" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(o) => o.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<UserMinus className="h-6 w-6" />}
                title="No active offboarding"
                description="Resignation and exit workflows will appear here."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
