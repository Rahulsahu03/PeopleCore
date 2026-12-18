import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

export const attendanceRouter = Router();

attendanceRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const where =
      req.user!.role === 'EMPLOYEE' && req.user!.employeeId
        ? { employeeId: req.user!.employeeId }
        : {};
    const events = await prisma.attendanceEvent.findMany({
      where,
      orderBy: { date: 'desc' },
      take: 50,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/check-in', authenticate, async (req, res, next) => {
  try {
    if (!req.user!.employeeId) {
      res.status(400).json({ error: { code: 'NO_EMPLOYEE_PROFILE', message: 'User has no employee profile' } });
      return;
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const existing = await prisma.attendanceEvent.findUnique({
      where: { employeeId_date: { employeeId: req.user!.employeeId, date: today } },
    });

    if (existing?.checkIn) {
      res.status(409).json({ error: { code: 'DUPLICATE_CHECK_IN', message: 'Already checked in today' } });
      return;
    }

    const record = await prisma.attendanceEvent.upsert({
      where: { employeeId_date: { employeeId: req.user!.employeeId, date: today } },
      create: {
        employeeId: req.user!.employeeId,
        date: today,
        checkIn: new Date(),
        status: 'PRESENT',
      },
      update: { checkIn: new Date() },
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/check-out', authenticate, async (req, res, next) => {
  try {
    if (!req.user!.employeeId) {
      res.status(400).json({ error: { code: 'NO_EMPLOYEE_PROFILE', message: 'User has no employee profile' } });
      return;
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const existing = await prisma.attendanceEvent.findUnique({
      where: { employeeId_date: { employeeId: req.user!.employeeId, date: today } },
    });

    if (!existing || !existing.checkIn) {
      res.status(400).json({ error: { code: 'NO_CHECK_IN', message: 'Must check in before checking out' } });
      return;
    }

    const now = new Date();
    const workedMinutes = Math.floor((now.getTime() - existing.checkIn.getTime()) / 60000);
    const overtimeMinutes = Math.max(0, workedMinutes - 480);

    const updated = await prisma.attendanceEvent.update({
      where: { id: existing.id },
      data: { checkOut: now, overtimeMinutes },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});
