import 'reflect-metadata';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { createApp } from './bootstrap/app.js';
import { logger } from './infrastructure/services/pino-logger.js';

const start = async (): Promise<void> => {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000,
    autoIndex: env.NODE_ENV !== 'production'
  });
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'NearbyBike API listening');
  });

  const shutdown = (signal: string): void => {
    logger.info({ signal }, 'Shutting down API');
    server.close(() => {
      void mongoose.disconnect().finally(() => process.exit(0));
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
};

start().catch((error: unknown) => {
  logger.error({ errorName: error instanceof Error ? error.name : 'UnknownError' }, 'API startup failed');
  process.exitCode = 1;
});
