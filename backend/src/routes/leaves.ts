import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { recordAuditLog } from '../services/audit';

export const leavesRouter = Router();

leavesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const where =
      req.user!.role === 'EMPLOYEE' && req.user!.employeeId
        ? { employeeId: req.user!.employeeId }
        : {};
    const leaves = await prisma.leaveRequest.findMany({
      where,
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(leaves);
  } catch (err) {
    next(err);
  }
});

leavesRouter.post('/', authenticate, async (req, res, next) => {
  try {
    if (!req.user!.employeeId) {
      res.status(400).json({ error: { code: 'NO_EMPLOYEE_PROFILE', message: 'Employee profile required' } });
      return;
    }
    const schema = z.object({
      leaveType: z.enum(['ANNUAL', 'SICK', 'UNPAID']),
      startDate: z.string(),
      endDate: z.string(),
      reason: z.string().min(3),
    });
    const data = schema.parse(req.body);
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (end < start) {
      res.status(400).json({ error: { code: 'INVALID_DATES', message: 'End date must be after start date' } });
      return;
    }

    // Overlap prevention
    const overlapping = await prisma.leaveRequest.findFirst({
      where: {
        employeeId: req.user!.employeeId,
        status: { in: ['PENDING', 'APPROVED'] },
        AND: [{ startDate: { lte: end } }, { endDate: { gte: start } }],
      },
    });
    if (overlapping) {
      res.status(409).json({
        error: { code: 'LEAVE_OVERLAP', message: 'Leave request overlaps with an existing request' },
      });
      return;
    }

    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    const created = await prisma.leaveRequest.create({
      data: {
        employeeId: req.user!.employeeId,
        leaveType: data.leaveType,
        startDate: start,
        endDate: end,
        days,
        reason: data.reason,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

leavesRouter.patch('/:id/decision', authenticate, authorize('MANAGER', 'HR_OFFICER', 'ADMIN'), async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['APPROVED', 'REJECTED']),
      rejectionReason: z.string().optional(),
    });
    const { status, rejectionReason } = schema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      const leave = await tx.leaveRequest.findUnique({ where: { id: String(req.params.id) } });
      if (!leave) throw Object.assign(new Error('Leave request not found'), { status: 404 });
      if (leave.status !== 'PENDING') {
        throw Object.assign(new Error('Leave request already processed'), { status: 409 });
      }

      if (status === 'APPROVED' && leave.leaveType !== 'UNPAID') {
        const year = leave.startDate.getUTCFullYear();
        const bal = await tx.leaveBalance.findUnique({
          where: { employeeId_leaveType_year: { employeeId: leave.employeeId, leaveType: leave.leaveType, year } },
        });
        if (bal) {
          await tx.leaveBalance.update({
            where: { id: bal.id },
            data: { balance: { decrement: leave.days } },
          });
        }
      }

      return tx.leaveRequest.update({
        where: { id: leave.id },
        data: { status, rejectionReason, approverId: req.user!.userId },
      });
    });

    await recordAuditLog({
      tenantId: req.user!.tenantId,
      actorId: req.user!.userId,
      action: `LEAVE_${status}`,
      entityType: 'LeaveRequest',
      entityId: updated.id,
      correlationId: req.correlationId || 'unknown',
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});
