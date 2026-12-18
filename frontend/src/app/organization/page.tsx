'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, Skeleton } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface Department {
  id: string;
  name: string;
  code: string;
  _count?: { employees: number };
}

export default function OrganizationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const canManage = user?.role === 'HR_OFFICER' || user?.role === 'ADMIN';

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => apiFetch<Department[]>('/organization/departments'),
    enabled: !!user,
  });

  const createDept = useMutation({
    mutationFn: () =>
      apiFetch('/organization/departments', {
        method: 'POST',
        body: JSON.stringify({ name, code }),
      }),
    onSuccess: () => {
      toast('Department created', 'success');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setOpen(false);
      setName('');
      setCode('');
    },
    onError: (err: Error) => toast(err.message, 'error'),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Organization Structure</h1>
            <p className="text-sm text-slate-500">Departments, designations, and reporting hierarchy</p>
          </div>
          {canManage && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              New Department
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : !departments?.length ? (
          <EmptyState
            icon={<Building2 className="h-6 w-6" />}
            title="No departments yet"
            description="Create your first department to organize employees."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
              <Card key={dept.id}>
                <CardHeader title={dept.name} description={`Code: ${dept.code}`} />
                <CardContent>
                  <p className="text-2xl font-bold text-navy-900">{dept._count?.employees ?? 0}</p>
                  <p className="text-xs text-slate-500">Assigned employees</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Department">
        <div className="space-y-4">
          <Input label="Department Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Department Code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ENG" />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => createDept.mutate()} loading={createDept.isPending}>Create</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
