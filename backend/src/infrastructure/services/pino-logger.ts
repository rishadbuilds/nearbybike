import { injectable } from 'tsyringe';
import pino from 'pino';
import type { Logger } from '../../application/ports/security.js';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'password', 'passwordHash', 'token', 'idToken', 'refreshToken', 'accessToken'],
    censor: '[REDACTED]'
  }
});

@injectable()
export class PinoLogger implements Logger {
  info(message: string, data?: Record<string, unknown>): void { logger.info(data ?? {}, message); }
  warn(message: string, data?: Record<string, unknown>): void { logger.warn(data ?? {}, message); }
  error(message: string, data?: Record<string, unknown>): void { logger.error(data ?? {}, message); }
}

export { logger };
