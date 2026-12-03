import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { DuplicateCaseError } from '../storage/sqliteRepositories.js';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested API endpoint does not exist.',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation Error',
      message: 'Request validation failed.',
      issues: err.issues,
    });
    return;
  }

  if (err instanceof DuplicateCaseError) {
    res.status(409).json({
      error: 'Conflict',
      message: err.message,
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';

  res.status(500).json({
    error: 'Internal Server Error',
    message,
  });
}
