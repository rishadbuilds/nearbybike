import type { RequestHandler } from 'express';
import { container } from 'tsyringe';
import { UnauthorizedError } from '../../domain/errors/app-error.js';
import { ForbiddenError } from '../../domain/errors/app-error.js';
import type { UserRole } from '../../domain/entities/user.js';
import type { AccessTokenService } from '../../application/ports/security.js';
import { TOKENS } from '../../application/ports/tokens.js';
import { asyncHandler } from './async-handler.js';

export const requireAuth: RequestHandler = asyncHandler(async (request, _response, next) => {
  const header = request.header('authorization');
  if (!header?.startsWith('Bearer ')) throw new UnauthorizedError('Authentication required');
  const tokenService = container.resolve<AccessTokenService>(TOKENS.AccessTokenService);
  request.auth = tokenService.verify(header.slice('Bearer '.length));
  next();
});

export const requireRole = (...allowedRoles: UserRole[]): RequestHandler =>
  asyncHandler(async (request, _response, next) => {
    if (!request.auth) throw new UnauthorizedError('Authentication required');
    if (!allowedRoles.includes(request.auth.role)) throw new ForbiddenError();
    next();
  });
