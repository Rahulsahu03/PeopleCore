import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { recordAuditLog } from '../services/audit';

export const payrollRouter = Router();

payrollRouter.get('/runs', authenticate, authorize('PAYROLL_SPECIALIST', 'ADMIN'), async (req, res, next) => {
  try {
    const runs = await prisma.payrollRun.findMany({
      where: { tenantId: req.user!.tenantId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(runs);
  } catch (err) {
    next(err);
  }
});

// Idempotent payroll execution for a defined pay period
payrollRouter.post('/runs', authenticate, authorize('PAYROLL_SPECIALIST', 'ADMIN'), async (req, res, next) => {
  try {
    const schema = z.object({ periodStart: z.string(), periodEnd: z.string() });
    const { periodStart, periodEnd } = schema.parse(req.body);
    const start = new Date(periodStart);
    const end = new Date(periodEnd);

    const existing = await prisma.payrollRun.findUnique({
      where: { tenantId_periodStart_periodEnd: { tenantId: req.user!.tenantId, periodStart: start, periodEnd: end } },
    });

    if (existing) {
      if (existing.status === 'APPROVED') {
        res.status(409).json({
          error: { code: 'PAYROLL_ALREADY_APPROVED', message: 'Payroll for this period is already approved and locked' },
        });
        return;
      }
      res.json(existing);
      return;
    }

    const employees = await prisma.employee.findMany({
      where: { tenantId: req.user!.tenantId, status: 'ACTIVE' },
      include: { salaryStructure: true },
    });

    const run = await prisma.$transaction(async (tx) => {
      const createdRun = await tx.payrollRun.create({
        data: { tenantId: req.user!.tenantId, periodStart: start, periodEnd: end, status: 'PROCESSING' },
      });

      let totalGross = 0;
      let totalNet = 0;

      for (const emp of employees) {
        if (!emp.salaryStructure) continue;
        const basic = Number(emp.salaryStructure.basicSalary);
        const allowances = Number(emp.salaryStructure.allowances);
        const deductions = Number(emp.salaryStructure.deductions);
        const taxRate = Number(emp.salaryStructure.taxRate);
        const gross = Number((basic + allowances).toFixed(2));
        const tax = Number((gross * taxRate).toFixed(2));
        const totalDed = Number((deductions + tax).toFixed(2));
        const net = Number((gross - totalDed).toFixed(2));

        totalGross += gross;
        totalNet += net;

        await tx.payslip.create({
          data: {
            payrollRunId: createdRun.id,
            employeeId: emp.id,
            grossPay: gross,
            deductions: totalDed,
            netPay: net,
            breakdown: { basic, allowances, deductions, tax },
          },
        });
      }

      return tx.payrollRun.update({
        where: { id: createdRun.id },
        data: { totalGross, totalNet, status: 'DRAFT' },
      });
    });

    await recordAuditLog({
      tenantId: req.user!.tenantId,
      actorId: req.user!.userId,
      action: 'PAYROLL_RUN_EXECUTED',
      entityType: 'PayrollRun',
      entityId: run.id,
      correlationId: req.correlationId || 'unknown',
    });

    res.status(201).json(run);
  } catch (err) {
    next(err);
  }
});

payrollRouter.post('/runs/:id/approve', authenticate, authorize('PAYROLL_SPECIALIST', 'ADMIN'), async (req, res, next) => {
  try {
    const run = await prisma.payrollRun.update({
      where: { id: String(req.params.id) },
      data: { status: 'APPROVED', approvedAt: new Date() },
    });
    await recordAuditLog({
      tenantId: req.user!.tenantId,
      actorId: req.user!.userId,
      action: 'PAYROLL_RUN_APPROVED',
      entityType: 'PayrollRun',
      entityId: run.id,
      correlationId: req.correlationId || 'unknown',
    });
    res.json(run);
  } catch (err) {
    next(err);
  }
});
