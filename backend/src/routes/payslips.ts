import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

export const payslipsRouter = Router();

payslipsRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const isPrivileged = req.user!.role === 'PAYROLL_SPECIALIST' || req.user!.role === 'ADMIN';
    const where = isPrivileged ? {} : { employeeId: req.user!.employeeId || '__none__' };

    const payslips = await prisma.payslip.findMany({
      where,
      include: { payrollRun: { select: { periodStart: true, periodEnd: true, status: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(payslips);
  } catch (err) {
    next(err);
  }
});

payslipsRouter.get('/:id/download', authenticate, async (req, res, next) => {
  try {
    const payslip = await prisma.payslip.findUnique({
      where: { id: String(req.params.id) },
      include: { employee: true, payrollRun: true },
    });
    if (!payslip) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Payslip not found' } });
      return;
    }
    const isPrivileged = req.user!.role === 'PAYROLL_SPECIALIST' || req.user!.role === 'ADMIN';
    if (!isPrivileged && payslip.employeeId !== req.user!.employeeId) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="payslip-${payslip.id}.txt"`);
    res.send(
      `PEOPLECORE PAYSLIP\nEmployee: ${payslip.employee.firstName} ${payslip.employee.lastName}\nGross: ${payslip.grossPay}\nDeductions: ${payslip.deductions}\nNet Pay: ${payslip.netPay}\n`
    );
  } catch (err) {
    next(err);
  }
});
