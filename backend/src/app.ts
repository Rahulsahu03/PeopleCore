import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { correlationMiddleware, errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { employeesRouter } from './routes/employees';
import { organizationRouter } from './routes/organization';
import { attendanceRouter } from './routes/attendance';
import { shiftsRouter } from './routes/shifts';
import { leavesRouter } from './routes/leaves';
import { payrollRouter } from './routes/payroll';
import { payslipsRouter } from './routes/payslips';
import { modulesRouter } from './routes/modules';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        const allowed = process.env.CORS_ORIGIN || 'http://localhost:3000';
        if (
          !origin ||
          origin === allowed ||
          origin.endsWith('.onrender.com') ||
          origin.endsWith('.vercel.app')
        ) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(correlationMiddleware);
  app.use(morgan('combined'));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'peoplecore-backend', timestamp: new Date().toISOString() });
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/employees', employeesRouter);
  app.use('/api/v1/organization', organizationRouter);
  app.use('/api/v1/attendance', attendanceRouter);
  app.use('/api/v1/shifts', shiftsRouter);
  app.use('/api/v1/leaves', leavesRouter);
  app.use('/api/v1/payroll', payrollRouter);
  app.use('/api/v1/payslips', payslipsRouter);
  app.use('/api/v1', modulesRouter);

  app.use(errorHandler);
  return app;
}

export default createApp();
