import type { RefreshSession } from '../entities/refresh-session.js';

export interface RefreshSessionRepository {
  create(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshSession>;
  consume(tokenHash: string, now: Date): Promise<RefreshSession | null>;
  revoke(tokenHash: string, now: Date): Promise<void>;
  revokeAllForUser(userId: string, now: Date): Promise<void>;
}
