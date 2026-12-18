'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface Review {
  id: string;
  cycle: string;
  rating: number;
  status: string;
  updatedAt: string;
  employee: { firstName: string; lastName: string };
}

export default function PerformancePage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['performance'],
    queryFn: () => apiFetch<Review[]>('/performance'),
    enabled: !!user,
  });

  const columns: Column<Review>[] = [
    { key: 'emp', header: 'Employee', render: (r) => `${r.employee.firstName} ${r.employee.lastName}` },
    { key: 'cycle', header: 'Review Cycle', render: (r) => r.cycle },
    { key: 'rating', header: 'Rating', render: (r) => `${r.rating} / 5` },
    { key: 'status', header: 'Status', render: (r) => <Badge variant="info">{r.status}</Badge> },
    { key: 'updated', header: 'Updated', render: (r) => formatDate(r.updatedAt) },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Performance Reviews</h1>
          <p className="text-sm text-slate-500">Goals, KPIs, and manager evaluations</p>
        </div>
        <Card>
          <CardHeader title="Review Cycles" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(r) => r.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<Award className="h-6 w-6" />}
                title="No performance reviews"
                description="Performance reviews for the current cycle will appear here."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
