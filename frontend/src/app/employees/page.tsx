'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  joiningDate: string;
  department?: { name: string };
  designation?: { title: string };
}

const createEmployeeSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Valid email required'),
  joiningDate: z.string().min(1, 'Joining date is required'),
});

type CreateEmployeeForm = z.infer<typeof createEmployeeSchema>;

export default function EmployeesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const canManage = user?.role === 'HR_OFFICER' || user?.role === 'ADMIN';

  const { data, isLoading } = useQuery({
    queryKey: ['employees', search, page],
    queryFn: () =>
      apiFetch<{ items: Employee[]; totalPages: number }>(
        `/employees?search=${encodeURIComponent(search)}&page=${page}&limit=10`
      ),
    enabled: !!user,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeForm>({ resolver: zodResolver(createEmployeeSchema) });

  const createMutation = useMutation({
    mutationFn: (payload: CreateEmployeeForm) =>
      apiFetch('/employees', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      toast('Employee created successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  const columns: Column<Employee>[] = [
    { key: 'code', header: 'ID', render: (e) => <span className="font-mono text-xs">{e.employeeCode}</span> },
    {
      key: 'name',
      header: 'Employee',
      render: (e) => (
        <div>
          <p className="font-medium text-navy-900">{e.firstName} {e.lastName}</p>
          <p className="text-xs text-slate-500">{e.email}</p>
        </div>
      ),
    },
    { key: 'dept', header: 'Department', render: (e) => e.department?.name || 'Unassigned' },
    { key: 'title', header: 'Designation', render: (e) => e.designation?.title || '—' },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <Badge variant={e.status === 'ACTIVE' ? 'success' : 'warning'}>{e.status}</Badge>
      ),
    },
    { key: 'joined', header: 'Joined', render: (e) => formatDate(e.joiningDate) },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Employee Directory</h1>
            <p className="text-sm text-slate-500">Search and manage workforce profiles</p>
          </div>
          {canManage && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          )}
        </div>

        <Card>
          <CardHeader
            title="All Employees"
            action={
              <div className="relative w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name or email..."
                  className="h-9 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            }
          />
          <DataTable
            columns={columns}
            data={data?.items || []}
            keyExtractor={(e) => e.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No employees found"
                description="Try adjusting your search query or add a new employee."
              />
            }
          />
          <Pagination page={page} totalPages={data?.totalPages || 1} onPageChange={setPage} />
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Employee">
        <form onSubmit={handleSubmit((v) => createMutation.mutate(v))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" error={errors.firstName?.message} {...register('firstName')} />
            <Input label="Last Name" error={errors.lastName?.message} {...register('lastName')} />
          </div>
          <Input label="Work Email" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Joining Date" type="date" error={errors.joiningDate?.message} {...register('joiningDate')} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              Create Employee
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
