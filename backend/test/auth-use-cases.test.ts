import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { NewUser, User } from '../src/domain/entities/user.js';
import type { RefreshSessionRepository } from '../src/domain/repositories/refresh-session-repository.js';
import type { UserRepository } from '../src/domain/repositories/user-repository.js';
import type { AccessTokenService, AuthConfiguration, EmailSender, GoogleIdentityVerifier, Logger, PasswordHasher } from '../src/application/ports/security.js';

const now = new Date();
const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-id',
  email: 'rider@example.com',
  name: 'Rider',
  phoneNumber: null,
  profilePictureUrl: null,
  address: null,
  city: null,
  state: null,
  country: null,
  phoneVerificationStatus: 'UNVERIFIED',
  kycVerificationStatus: 'NOT_SUBMITTED',
  accountStatus: 'ACTIVE',
  passwordHash: 'hashed-password',
  googleSubject: null,
  role: 'USER',
  emailVerifiedAt: now,
  passwordResetTokenHash: null,
  passwordResetExpiresAt: null,
  emailVerificationTokenHash: null,
  emailVerificationExpiresAt: null,
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

function createHarness(overrides: {
  userRepository?: Partial<UserRepository>;
  email?: Partial<EmailSender>;
  google?: Partial<GoogleIdentityVerifier>;
} = {}) {
  const createdUsers: NewUser[] = [];
  const verificationEmails: Array<{ to: string; token: string }> = [];
  const createdSessionHashes: string[] = [];
  const users: UserRepository = {
    create: async (input) => {
      createdUsers.push(input);
      return makeUser({ email: input.email, name: input.name, passwordHash: input.passwordHash });
    },
    findById: async () => null,
    findByEmail: async () => null,
    findByGoogleSubject: async () => null,
    updateProfile: async () => makeUser(),
    updateCredentials: async () => makeUser(),
    linkGoogleAccount: async (_id, googleSubject, verifiedAt) => makeUser({ googleSubject, emailVerifiedAt: verifiedAt }),
    setEmailVerification: async () => undefined,
    verifyEmail: async () => null,
    setPasswordReset: async () => undefined,
    resetPassword: async () => null,
    ...overrides.userRepository,
  };
  const sessions: RefreshSessionRepository = {
    create: async (userId, tokenHash, expiresAt) => {
      createdSessionHashes.push(tokenHash);
      return { id: 'session-id', userId, tokenHash, expiresAt, revokedAt: null, createdAt: now };
    },
    consume: async () => null,
    revoke: async () => undefined,
    revokeAllForUser: async () => undefined,
  };
  const passwords: PasswordHasher = {
    hash: async (password) => `hashed:${password}`,
    verify: async (hash, password) => hash === `hashed:${password}`,
  };
  const accessTokens: AccessTokenService = {
    issue: () => 'test-access-token',
    verify: () => ({ userId: 'user-id', role: 'USER' }),
  };
  const google: GoogleIdentityVerifier = {
    verify: async () => ({ subject: 'google-subject', email: 'rider@example.com', name: 'Rider', emailVerified: true }),
    ...overrides.google,
  };
  const email: EmailSender = {
    isAvailable: () => true,
    sendVerification: async (to, token) => { verificationEmails.push({ to, token }); },
    sendPasswordReset: async () => undefined,
    ...overrides.email,
  };
  const config: AuthConfiguration = { refreshTokenTtlDays: 30 };
  const logger: Logger = { info: () => undefined, warn: () => undefined, error: () => undefined };

  return {
    createdUsers,
    verificationEmails,
    createdSessionHashes,
    dependencies: { users, sessions, passwords, accessTokens, google, email, config, logger },
  };
}

test('registration stores a non-login account and sends a one-time email verification token', async () => {
  const { AuthUseCases } = await import('../src/application/use-cases/auth-use-cases.js');
  const harness = createHarness();
  const auth = new AuthUseCases(
    harness.dependencies.users,
    harness.dependencies.sessions,
    harness.dependencies.passwords,
    harness.dependencies.accessTokens,
    harness.dependencies.google,
    harness.dependencies.email,
    harness.dependencies.config,
    harness.dependencies.logger,
  );

  const result = await auth.register({ name: ' Rider ', email: 'RIDER@example.com', password: 'a-strong-password' });

  assert.equal(result.user.email, 'rider@example.com');
  assert.equal(harness.createdUsers[0]?.passwordHash, 'hashed:a-strong-password');
  assert.equal('role' in (harness.createdUsers[0] ?? {}), false);
  assert.equal(harness.createdSessionHashes.length, 0);
  assert.equal(harness.verificationEmails.length, 1);
  assert.equal(harness.verificationEmails[0]?.to, 'rider@example.com');
});

test('password login denies unverified email and issues a session after verification', async () => {
  const { AuthUseCases } = await import('../src/application/use-cases/auth-use-cases.js');
  let user = makeUser({ emailVerifiedAt: null, passwordHash: 'hashed:a-strong-password' });
  const harness = createHarness({
    userRepository: { findByEmail: async () => user },
  });
  const auth = new AuthUseCases(
    harness.dependencies.users,
    harness.dependencies.sessions,
    harness.dependencies.passwords,
    harness.dependencies.accessTokens,
    harness.dependencies.google,
    harness.dependencies.email,
    harness.dependencies.config,
    harness.dependencies.logger,
  );

  await assert.rejects(auth.login({ email: user.email, password: 'a-strong-password' }), /not verified/);
  user = makeUser({ passwordHash: 'hashed:a-strong-password' });
  const result = await auth.login({ email: user.email, password: 'a-strong-password' });

  assert.equal(result.accessToken, 'test-access-token');
  assert.equal(harness.createdSessionHashes.length, 1);
});

test('Google sign-in creates only a USER account from a verified provider identity', async () => {
  const { AuthUseCases } = await import('../src/application/use-cases/auth-use-cases.js');
  const harness = createHarness();
  const auth = new AuthUseCases(
    harness.dependencies.users,
    harness.dependencies.sessions,
    harness.dependencies.passwords,
    harness.dependencies.accessTokens,
    harness.dependencies.google,
    harness.dependencies.email,
    harness.dependencies.config,
    harness.dependencies.logger,
  );

  const result = await auth.googleLogin('provider-id-token');

  assert.equal(result.user.role, 'USER');
  assert.equal(harness.createdUsers[0]?.googleSubject, 'google-subject');
  assert.equal('role' in (harness.createdUsers[0] ?? {}), false);
  assert.equal(harness.createdSessionHashes.length, 1);
});

test('Google sign-in rejects an identity with an unverified email', async () => {
  const { AuthUseCases } = await import('../src/application/use-cases/auth-use-cases.js');
  const harness = createHarness({
    google: { verify: async () => ({ subject: 'google-subject', email: 'rider@example.com', name: 'Rider', emailVerified: false }) },
  });
  const auth = new AuthUseCases(
    harness.dependencies.users,
    harness.dependencies.sessions,
    harness.dependencies.passwords,
    harness.dependencies.accessTokens,
    harness.dependencies.google,
    harness.dependencies.email,
    harness.dependencies.config,
    harness.dependencies.logger,
  );

  await assert.rejects(auth.googleLogin('provider-id-token'), /must be verified/);
  assert.equal(harness.createdUsers.length, 0);
});
