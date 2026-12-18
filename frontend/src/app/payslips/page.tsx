'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Download } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface Payslip {
  id: string;
  grossPay: string;
  deductions: string;
  netPay: string;
  payrollRun: { periodStart: string; periodEnd: string; status: string };
}

export default function PayslipsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['payslips'],
    queryFn: () => apiFetch<Payslip[]>('/payslips'),
    enabled: !!user,
  });

  const columns: Column<Payslip>[] = [
    {
      key: 'period',
      header: 'Pay Period',
      render: (p) => `${formatDate(p.payrollRun.periodStart)} – ${formatDate(p.payrollRun.periodEnd)}`,
    },
    { key: 'gross', header: 'Gross Pay', render: (p) => formatCurrency(p.grossPay) },
    { key: 'deductions', header: 'Deductions', render: (p) => formatCurrency(p.deductions) },
    {
      key: 'net',
      header: 'Net Pay',
      render: (p) => <span className="font-semibold text-navy-900">{formatCurrency(p.netPay)}</span>,
    },
    {
      key: 'download',
      header: 'Download',
      render: (p) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/payslips/${p.id}/download`, '_blank')}
        >
          <Download className="h-3.5 w-3.5" />
          PDF
        </Button>
      ),
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Payslips</h1>
          <p className="text-sm text-slate-500">View and download your monthly salary statements</p>
        </div>
        <Card>
          <CardHeader title="My Payslips" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(p) => p.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title="No payslips available"
                description="Payslips appear here once a payroll run is completed."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
