import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

export const shiftsRouter = Router();

shiftsRouter.get('/', authenticate, async (_req, res, next) => {
  try {
    const shifts = await prisma.shift.findMany({ orderBy: { name: 'asc' } });
    res.json(shifts);
  } catch (err) {
    next(err);
  }
});
