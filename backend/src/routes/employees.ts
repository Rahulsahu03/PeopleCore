import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { recordAuditLog } from '../services/audit';

export const employeesRouter = Router();

const createEmployeeSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  joiningDate: z.string(),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
});

employeesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const search = (req.query.search as string) || '';
    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '10', 10)));

    const where = {
      tenantId: req.user!.tenantId,
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' as const } },
              { lastName: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: { department: true, designation: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.employee.count({ where }),
    ]);

    res.json({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    next(err);
  }
});

employeesRouter.post('/', authenticate, authorize('HR_OFFICER', 'ADMIN'), async (req, res, next) => {
  try {
    const data = createEmployeeSchema.parse(req.body);
    const code = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    const employee = await prisma.employee.create({
      data: {
        tenantId: req.user!.tenantId,
        employeeCode: code,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        joiningDate: new Date(data.joiningDate),
        departmentId: data.departmentId,
        designationId: data.designationId,
      },
    });

    await recordAuditLog({
      tenantId: req.user!.tenantId,
      actorId: req.user!.userId,
      action: 'EMPLOYEE_CREATED',
      entityType: 'Employee',
      entityId: employee.id,
      correlationId: req.correlationId || 'unknown',
    });

    res.status(201).json(employee);
  } catch (err) {
    next(err);
  }
});

// Strict salary visibility enforcement
employeesRouter.get('/:id/salary', authenticate, async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const isSelf = req.user!.employeeId === id;
    const isPrivileged = req.user!.role === 'PAYROLL_SPECIALIST' || req.user!.role === 'ADMIN';

    if (!isSelf && !isPrivileged) {
      res.status(403).json({
        error: { code: 'FORBIDDEN_SALARY_ACCESS', message: 'You are not authorized to view this salary record' },
      });
      return;
    }

    const salary = await prisma.salaryStructure.findUnique({ where: { employeeId: id } });
    if (!salary) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Salary structure not found' } });
      return;
    }
    res.json(salary);
  } catch (err) {
    next(err);
  }
});
