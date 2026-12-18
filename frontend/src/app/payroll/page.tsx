'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, Play, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface PayrollRun {
  id: string;
  periodStart: string;
  periodEnd: string;
  status: string;
  totalGross: string;
  totalNet: string;
  createdAt: string;
}

export default function PayrollPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [periodStart, setPeriodStart] = useState('2026-12-01');
  const [periodEnd, setPeriodEnd] = useState('2026-12-31');

  const { data, isLoading } = useQuery({
    queryKey: ['payroll-runs'],
    queryFn: () => apiFetch<PayrollRun[]>('/payroll/runs'),
    enabled: !!user,
  });

  const runMutation = useMutation({
    mutationFn: () =>
      apiFetch('/payroll/runs', {
        method: 'POST',
        body: JSON.stringify({ periodStart, periodEnd }),
      }),
    onSuccess: () => {
      toast('Payroll run executed', 'success');
      queryClient.invalidateQueries({ queryKey: ['payroll-runs'] });
      setOpen(false);
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/payroll/runs/${id}/approve`, { method: 'POST' }),
    onSuccess: () => {
      toast('Payroll run approved', 'success');
      queryClient.invalidateQueries({ queryKey: ['payroll-runs'] });
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const columns: Column<PayrollRun>[] = [
    {
      key: 'period',
      header: 'Pay Period',
      render: (r) => `${formatDate(r.periodStart)} – ${formatDate(r.periodEnd)}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'APPROVED' ? 'success' : 'warning'}>{r.status}</Badge>
      ),
    },
    { key: 'gross', header: 'Total Gross', render: (r) => formatCurrency(r.totalGross) },
    { key: 'net', header: 'Total Net', render: (r) => formatCurrency(r.totalNet) },
    {
      key: 'action',
      header: 'Action',
      render: (r) =>
        r.status !== 'APPROVED' ? (
          <Button size="sm" variant="outline" onClick={() => approveMutation.mutate(r.id)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approve
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Locked</span>
        ),
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Payroll Runs</h1>
            <p className="text-sm text-slate-500">Idempotent Decimal-based payroll calculation &amp; approval</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Play className="h-4 w-4" />
            Execute Payroll
          </Button>
        </div>

        <Card>
          <CardHeader title="Payroll History" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(r) => r.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<DollarSign className="h-6 w-6" />}
                title="No payroll runs"
                description="Execute a payroll run for a pay period to generate payslips."
              />
            }
          />
        </Card>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Execute Payroll Run">
        <div className="space-y-4">
          <Input label="Period Start" type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
          <Input label="Period End" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => runMutation.mutate()} loading={runMutation.isPending}>Run Payroll</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
