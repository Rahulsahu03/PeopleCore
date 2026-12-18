'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarOff, Plus, Check, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface LeaveRequest {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  employee?: { firstName: string; lastName: string };
}

export default function LeavePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('ANNUAL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const canApprove = user?.role === 'MANAGER' || user?.role === 'HR_OFFICER' || user?.role === 'ADMIN';

  const { data, isLoading } = useQuery({
    queryKey: ['leaves'],
    queryFn: () => apiFetch<LeaveRequest[]>('/leaves'),
    enabled: !!user,
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      apiFetch('/leaves', {
        method: 'POST',
        body: JSON.stringify({ leaveType, startDate, endDate, reason }),
      }),
    onSuccess: () => {
      toast('Leave request submitted', 'success');
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      setModalOpen(false);
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const decideMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      apiFetch(`/leaves/${id}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      toast('Leave request updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const columns: Column<LeaveRequest>[] = [
    {
      key: 'emp',
      header: 'Employee',
      render: (l) => (l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : 'Me'),
    },
    { key: 'type', header: 'Type', render: (l) => l.leaveType },
    { key: 'dates', header: 'Dates', render: (l) => `${formatDate(l.startDate)} – ${formatDate(l.endDate)}` },
    { key: 'days', header: 'Days', render: (l) => l.days },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <Badge
          variant={
            l.status === 'APPROVED' ? 'success' : l.status === 'REJECTED' ? 'danger' : 'warning'
          }
        >
          {l.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) =>
        canApprove && l.status === 'PENDING' ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => decideMutation.mutate({ id: l.id, status: 'APPROVED' })}
            >
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => decideMutation.mutate({ id: l.id, status: 'REJECTED' })}
            >
              <X className="h-3.5 w-3.5 text-red-600" />
            </Button>
          </div>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Leave Management</h1>
            <p className="text-sm text-slate-500">Apply for leave, track balances, and manage approvals</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Request Leave
          </Button>
        </div>

        <Card>
          <CardHeader title="Leave Requests" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(l) => l.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<CalendarOff className="h-6 w-6" />}
                title="No leave requests"
                description="Submit a leave request using the button above."
              />
            }
          />
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request Leave">
        <div className="space-y-4">
          <Select
            label="Leave Type"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            options={[
              { value: 'ANNUAL', label: 'Annual Leave' },
              { value: 'SICK', label: 'Sick Leave' },
              { value: 'UNPAID', label: 'Unpaid Leave' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => applyMutation.mutate()} loading={applyMutation.isPending}>Submit</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
