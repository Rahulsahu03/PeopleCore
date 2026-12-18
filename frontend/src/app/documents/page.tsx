'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { FolderLock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable, Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface DocumentItem {
  id: string;
  title: string;
  category: string;
  createdAt: string;
  expiresAt: string | null;
}

export default function DocumentsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: () => apiFetch<DocumentItem[]>('/documents'),
    enabled: !!user,
  });

  const columns: Column<DocumentItem>[] = [
    { key: 'title', header: 'Document', render: (d) => <span className="font-medium text-navy-900">{d.title}</span> },
    { key: 'category', header: 'Category', render: (d) => <Badge>{d.category}</Badge> },
    { key: 'created', header: 'Uploaded', render: (d) => formatDate(d.createdAt) },
    { key: 'expires', header: 'Expires', render: (d) => (d.expiresAt ? formatDate(d.expiresAt) : 'Never') },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Documents</h1>
          <p className="text-sm text-slate-500">Secure employee records, policies, and expiry tracking</p>
        </div>
        <Card>
          <CardHeader title="Document Vault" />
          <DataTable
            columns={columns}
            data={data || []}
            keyExtractor={(d) => d.id}
            loading={isLoading}
            emptyState={
              <EmptyState
                icon={<FolderLock className="h-6 w-6" />}
                title="No documents found"
                description="Authorized HR and personal documents appear here."
              />
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}
