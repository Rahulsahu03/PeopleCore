'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface OnboardingTask {
  id: string;
  title: string;
  status: string;
  employee: { firstName: string; lastName: string; employeeCode: string };
}

export default function OnboardingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['onboarding'],
    queryFn: () => apiFetch<OnboardingTask[]>('/onboarding'),
    enabled: !!user,
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/onboarding/${id}/complete`, { method: 'PATCH' }),
    onSuccess: () => {
      toast('Onboarding task completed', 'success');
      queryClient.invalidateQueries({ queryKey: ['onboarding'] });
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const columns: Column<OnboardingTask>[] = [
    {
      key: 'employee',
      header: 'Employee',
      render: (t) => `${t.employee.firstName} ${t.employee.lastName} (${t.employee.employeeCode})`,
    },
    { key: 'title', header: 'Checklist Task', render: (t) => t.title },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <Badge variant={t.status === 'COMPLETED' ? 'success' : 'warning'}>{t.status}</Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (t) =>
        t.status !== 'COMPLETED' ? (
          <Button size="sm" variant="outline" onClick={() => completeMutation.mutate(t.id)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark Complete
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Done</span>
        ),
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Employee Onboarding</h1>
          <p className="text-sm text-slate-500">Track document checklists and employment activation</p>
        </div>

        <Card>
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(t) => t.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<UserPlus className="h-6 w-6" />}
                title="No onboarding tasks"
                description="All new hires have completed their onboarding checklists."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
