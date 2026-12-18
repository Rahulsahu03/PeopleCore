import { prisma } from '../lib/prisma';

export async function recordAuditLog(params: {
  tenantId?: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  correlationId: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: params.tenantId || 'default',
        actorId: params.actorId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        correlationId: params.correlationId,
        metadata: params.metadata ? (params.metadata as object) : undefined,
      },
    });
  } catch (err) {
    console.error('Failed to write audit log', err);
  }
}
