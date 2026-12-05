import 'reflect-metadata';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { pinoHttp } from 'pino-http';
import { container } from './container.js';
import { apiRouter } from '../presentation/http/routes.js';
import { createErrorHandler } from '../presentation/http/error-handler.js';
import { env } from '../config/env.js';
import { logger } from '../infrastructure/services/pino-logger.js';
import { TOKENS } from '../application/ports/tokens.js';
import type { Logger } from '../application/ports/security.js';

export const createApp = (): express.Express => {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGINS, credentials: true }));
  app.use(express.json({ limit: '32kb' }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));
  app.get('/health', (_request, response) => {
    const connected = mongoose.connection.readyState === 1;
    response.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });
  app.use('/api/v1', apiRouter);
  app.use((_request, response) => {
    response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });
  app.use(createErrorHandler(container.resolve<Logger>(TOKENS.Logger)));
  return app;
};
