'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  timezone: string;
  isOvernight: boolean;
}

export default function ShiftsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: () => apiFetch<Shift[]>('/shifts'),
    enabled: !!user,
  });

  const columns: Column<Shift>[] = [
    { key: 'name', header: 'Shift Name', render: (s) => <span className="font-medium text-navy-900">{s.name}</span> },
    { key: 'hours', header: 'Schedule', render: (s) => `${s.startTime} – ${s.endTime}` },
    { key: 'tz', header: 'Timezone', render: (s) => s.timezone },
    {
      key: 'overnight',
      header: 'Type',
      render: (s) => (
        <Badge variant={s.isOvernight ? 'info' : 'default'}>
          {s.isOvernight ? 'Overnight' : 'Standard'}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Shift Management</h1>
          <p className="text-sm text-slate-500">Standard and overnight shift schedules with timezone awareness</p>
        </div>
        <Card>
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(s) => s.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<CalendarClock className="h-6 w-6" />}
                title="No shifts configured"
                description="Shifts will appear here once created by HR."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
