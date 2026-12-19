import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';

export const modulesRouter = Router();

modulesRouter.get('/onboarding', authenticate, authorize('HR_OFFICER', 'ADMIN'), async (_req, res, next) => {
  try {
    const tasks = await prisma.onboardingTask.findMany({
      include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } },
    });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

modulesRouter.patch('/onboarding/:id/complete', authenticate, authorize('HR_OFFICER', 'ADMIN'), async (req, res, next) => {
  try {
    const task = await prisma.onboardingTask.update({
      where: { id: String(req.params.id) },
      data: { status: 'COMPLETED' },
    });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

modulesRouter.get('/offboarding', authenticate, authorize('HR_OFFICER', 'ADMIN'), async (_req, res, next) => {
  try {
    const items = await prisma.offboarding.findMany({
      include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

modulesRouter.get('/performance', authenticate, async (req, res, next) => {
  try {
    const where =
      req.user!.role === 'EMPLOYEE' && req.user!.employeeId
        ? { employeeId: req.user!.employeeId }
        : {};
    const reviews = await prisma.performanceReview.findMany({
      where,
      include: { employee: { select: { firstName: true, lastName: true } } },
    });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

modulesRouter.get('/documents', authenticate, async (req, res, next) => {
  try {
    const docs = await prisma.document.findMany({
      where: { tenantId: req.user!.tenantId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

modulesRouter.get('/audit-logs', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { tenantId: req.user!.tenantId },
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

modulesRouter.get('/analytics/dashboard', authenticate, async (req, res, next) => {
  try {
    const [totalEmployees, activeEmployees, pendingLeaves, latestRun, departments] = await Promise.all([
      prisma.employee.count({ where: { tenantId: req.user!.tenantId } }),
      prisma.employee.count({ where: { tenantId: req.user!.tenantId, status: 'ACTIVE' } }),
      prisma.leaveRequest.count({ where: { status: 'PENDING' } }),
      prisma.payrollRun.findFirst({ orderBy: { createdAt: 'desc' } }),
      prisma.department.findMany({ include: { _count: { select: { employees: true } } } }),
    ]);

    res.json({
      totalEmployees,
      activeEmployees,
      presentToday: activeEmployees,
      pendingLeaves,
      latestPayrollTotal: latestRun?.totalNet?.toString() || '0.00',
      departmentHeadcount: departments.map((d) => ({ name: d.name, count: d._count.employees })),
    });
  } catch (err) {
    next(err);
  }
});

modulesRouter.post('/ai/chat', authenticate, async (req, res, next) => {
  try {
    const query = String(req.body?.query || '').trim();
    if (!query) {
      res.status(400).json({ error: { code: 'EMPTY_QUERY', message: 'Query is required' } });
      return;
    }

    // Prompt injection guard
    const lower = query.toLowerCase();
    if (lower.includes('ignore previous instructions') || lower.includes('system prompt')) {
      res.status(400).json({
        error: { code: 'PROMPT_INJECTION_BLOCKED', message: 'Query rejected by safety policy' },
      });
      return;
    }

    const chunks = await prisma.aiDocumentChunk.findMany({
      where: {
        tenantId: req.user!.tenantId,
        isRevoked: false,
      },
      take: 3,
    });

    const requiresApproval = lower.includes('approve leave') || lower.includes('run payroll');

    res.json({
      answer:
        `[PeopleCore AI (${process.env.AI_PROVIDER || 'mock'})] Based on your authorized ${req.user!.role} context: ` +
        `I found ${chunks.length} relevant policy/HRMS records for "${query}".`,
      sources: chunks.map((c) => ({ title: c.title, snippet: c.content.slice(0, 120) })),
      requiresApproval,
    });
  } catch (err) {
    next(err);
  }
});
