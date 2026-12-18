import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { v4 as uuidv4 } from 'uuid';

export function correlationMiddleware(req: Request, res: Response, next: NextFunction) {
  const corrId = (req.headers['x-correlation-id'] as string) || uuidv4();
  req.correlationId = corrId;
  res.setHeader('x-correlation-id', corrId);
  next();
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const correlationId = req.correlationId || 'unknown';

  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
        correlationId,
      },
    });
    return;
  }

  const status = (err as { status?: number })?.status || 500;
  const message =
    status < 500 && err instanceof Error ? err.message : 'An unexpected internal error occurred';

  // Never expose stack traces to end users
  if (status >= 500) {
    console.error(JSON.stringify({ level: 'error', correlationId, message: err instanceof Error ? err.message : 'Unknown' }));
  }

  res.status(status).json({
    error: {
      code: status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
      message,
      correlationId,
    },
  });
}
