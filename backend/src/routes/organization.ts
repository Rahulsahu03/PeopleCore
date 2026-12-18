import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';

export const organizationRouter = Router();

organizationRouter.get('/departments', authenticate, async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      where: { tenantId: req.user!.tenantId },
      include: { _count: { select: { employees: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(departments);
  } catch (err) {
    next(err);
  }
});

organizationRouter.post('/departments', authenticate, authorize('HR_OFFICER', 'ADMIN'), async (req, res, next) => {
  try {
    const schema = z.object({ name: z.string().min(2), code: z.string().min(2).max(10) });
    const data = schema.parse(req.body);
    const dept = await prisma.department.create({
      data: { ...data, tenantId: req.user!.tenantId },
    });
    res.status(201).json(dept);
  } catch (err) {
    next(err);
  }
});
