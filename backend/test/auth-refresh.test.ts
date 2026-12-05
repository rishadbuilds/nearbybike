import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import { hashToken } from '../src/shared/token-crypto.js';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/nearbybike-test';
process.env.JWT_ACCESS_SECRET = 'test-secret-with-more-than-thirty-two-characters';
process.env.CLIENT_ORIGINS = 'http://localhost:5173,http://127.0.0.1:5173';
process.env.APP_BASE_URL = 'http://localhost:3000';
process.env.EMAIL_MODE = 'disabled';

const { AuthUseCases } = await import('../src/application/use-cases/auth-use-cases.js');

test('refresh consumes the old token and persists only a hash for the replacement', async () => {
  const now = new Date();
  const user = {
    id: 'user-id',
    email: 'rider@example.com',
    name: 'Rider',
    phoneNumber: null,
    profilePictureUrl: null,
    address: null,
    city: null,
    state: null,
    country: null,
    phoneVerificationStatus: 'UNVERIFIED' as const,
    kycVerificationStatus: 'NOT_SUBMITTED' as const,
    accountStatus: 'ACTIVE' as const,
    passwordHash: null,
    googleSubject: 'google-sub',
    role: 'USER' as const,
    emailVerifiedAt: now,
    passwordResetTokenHash: null,
    passwordResetExpiresAt: null,
    emailVerificationTokenHash: null,
    emailVerificationExpiresAt: null,
    createdAt: now,
    updatedAt: now
  };
  const createdSessions: Array<{ userId: string; tokenHash: string }> = [];
  let consumedHash = '';
  const useCases = new AuthUseCases(
    {
      findById: async () => user
    } as never,
    {
      consume: async (tokenHash: string) => {
        consumedHash = tokenHash;
        return { id: 'session-id', userId: user.id, tokenHash, expiresAt: now, revokedAt: now, createdAt: now };
      },
      create: async (userId: string, tokenHash: string) => {
        createdSessions.push({ userId, tokenHash });
        return { id: 'new-session', userId, tokenHash, expiresAt: now, revokedAt: null, createdAt: now };
      }
    } as never,
    {} as never,
    { issue: () => 'short-access-token' } as never,
    {} as never,
    {} as never,
    { refreshTokenTtlDays: 30 },
    { info: () => undefined, warn: () => undefined, error: () => undefined }
  );
  const result = await useCases.refresh('old-opaque-refresh-token');

  assert.equal(consumedHash, hashToken('old-opaque-refresh-token'));
  assert.equal(createdSessions.length, 1);
  assert.equal(createdSessions[0]?.userId, user.id);
  assert.notEqual(createdSessions[0]?.tokenHash, result.refreshToken);
  assert.equal(createdSessions[0]?.tokenHash, hashToken(result.refreshToken));
  assert.equal(result.accessToken, 'short-access-token');
});
