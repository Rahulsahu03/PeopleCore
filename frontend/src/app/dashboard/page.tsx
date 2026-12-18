'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, UserCheck, CalendarOff, DollarSign, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/utils';

interface DashboardSummary {
  totalEmployees: number;
  activeEmployees: number;
  presentToday: number;
  pendingLeaves: number;
  latestPayrollTotal: string;
  departmentHeadcount: { name: string; count: number }[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => apiFetch<DashboardSummary>('/analytics/dashboard'),
    enabled: !!user,
  });

  const kpis = [
    { label: 'Total Employees', value: data?.totalEmployees ?? 0, icon: Users, color: 'text-brand-600 bg-brand-50' },
    { label: 'Present Today', value: data?.presentToday ?? 0, icon: UserCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending Leaves', value: data?.pendingLeaves ?? 0, icon: CalendarOff, color: 'text-amber-600 bg-amber-50' },
    {
      label: 'Latest Payroll',
      value: data?.latestPayrollTotal ? formatCurrency(data.latestPayrollTotal) : '$0.00',
      icon: DollarSign,
      color: 'text-navy-800 bg-slate-100',
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
          </h1>
          <p className="text-sm text-slate-500">
            Role-aware workforce overview &amp; operational metrics
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load dashboard metrics. Ensure the backend API is running.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label}>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{kpi.label}</p>
                    {isLoading ? (
                      <Skeleton className="mt-2 h-7 w-20" />
                    ) : (
                      <p className="mt-1 text-2xl font-bold text-navy-900">{kpi.value}</p>
                    )}
                  </div>
                  <div className={`rounded-xl p-3 ${kpi.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader
            title="Headcount by Department"
            description="Active synthetic workforce distribution"
            action={<TrendingUp className="h-5 w-5 text-slate-400" />}
          />
          <CardContent className="h-72">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.departmentHeadcount || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
