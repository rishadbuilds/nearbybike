import { injectable } from 'tsyringe';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../domain/errors/app-error.js';
import type { AccessTokenService } from '../../application/ports/security.js';
import type { UserRole } from '../../domain/entities/user.js';

@injectable()
export class JwtAccessTokenService implements AccessTokenService {
  issue(userId: string, role: UserRole): string {
    return jwt.sign({ role }, env.JWT_ACCESS_SECRET, {
      subject: userId,
      expiresIn: env.JWT_ACCESS_TTL as NonNullable<jwt.SignOptions['expiresIn']>,
      issuer: 'nearbybike-api',
      audience: 'nearbybike-client'
    });
  }

  verify(token: string): { userId: string; role: UserRole } {
    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: 'nearbybike-api',
        audience: 'nearbybike-client'
      });
      if (
        typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        (payload.role !== 'USER' && payload.role !== 'ADMIN')
      ) {
        throw new UnauthorizedError('Invalid access token');
      }
      return { userId: payload.sub, role: payload.role };
    } catch {
      throw new UnauthorizedError('Invalid or expired access token');
    }
  }
}
