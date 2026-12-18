'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, LogIn, LogOut } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  overtimeMinutes: number;
}

export default function AttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => apiFetch<AttendanceRecord[]>('/attendance'),
    enabled: !!user,
  });

  const checkInMutation = useMutation({
    mutationFn: () => apiFetch('/attendance/check-in', { method: 'POST' }),
    onSuccess: () => {
      toast('Checked in successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const checkOutMutation = useMutation({
    mutationFn: () => apiFetch('/attendance/check-out', { method: 'POST' }),
    onSuccess: () => {
      toast('Checked out successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const columns: Column<AttendanceRecord>[] = [
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    {
      key: 'in',
      header: 'Check In',
      render: (r) => (r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '—'),
    },
    {
      key: 'out',
      header: 'Check Out',
      render: (r) => (r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '—'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'PRESENT' ? 'success' : 'warning'}>{r.status}</Badge>
      ),
    },
    { key: 'ot', header: 'Overtime', render: (r) => `${r.overtimeMinutes} min` },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Attendance</h1>
            <p className="text-sm text-slate-500">Daily check-in, check-out, and attendance history</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => checkInMutation.mutate()} loading={checkInMutation.isPending}>
              <LogIn className="h-4 w-4" />
              Check In
            </Button>
            <Button
              variant="secondary"
              onClick={() => checkOutMutation.mutate()}
              loading={checkOutMutation.isPending}
            >
              <LogOut className="h-4 w-4" />
              Check Out
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader title="Attendance Log" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(r) => r.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<Clock className="h-6 w-6" />}
                title="No attendance records"
                description="Click Check In to record your attendance for today."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
