'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  correlationId: string;
  createdAt: string;
  actor?: { email: string };
}

export default function AuditLogsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => apiFetch<AuditLog[]>('/audit-logs'),
    enabled: !!user,
  });

  const columns: Column<AuditLog>[] = [
    { key: 'action', header: 'Action', render: (a) => <Badge variant="info">{a.action}</Badge> },
    { key: 'entity', header: 'Entity', render: (a) => `${a.entityType} (${a.entityId.slice(0, 8)})` },
    { key: 'actor', header: 'Actor', render: (a) => a.actor?.email || 'System' },
    { key: 'corr', header: 'Correlation ID', render: (a) => <span className="font-mono text-xs">{a.correlationId}</span> },
    { key: 'time', header: 'Timestamp', render: (a) => formatDate(a.createdAt) },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Audit Logs</h1>
          <p className="text-sm text-slate-500">Immutable record of system actions and correlation IDs</p>
        </div>
        <Card>
          <CardHeader title="Recent Audit Events" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(a) => a.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<ShieldAlert className="h-6 w-6" />}
                title="No audit events"
                description="Audit logs are recorded automatically for all mutations."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
