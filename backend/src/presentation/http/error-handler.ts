import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../domain/errors/app-error.js';
import type { Logger } from '../../application/ports/security.js';

export const createErrorHandler = (logger: Logger): ErrorRequestHandler =>
  (error: unknown, _request, response, next) => {
    void next;
    if (error instanceof ZodError) {
      response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: error.flatten() }
      });
      return;
    }
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ error: { code: error.code, message: error.message } });
      return;
    }
    const mongoError = error as { code?: number };
    if (mongoError.code === 11000) {
      response.status(409).json({ error: { code: 'CONFLICT', message: 'Resource already exists' } });
      return;
    }
    logger.error('Unhandled request error', {
      errorName: error instanceof Error ? error.name : 'UnknownError'
    });
    response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
  };
