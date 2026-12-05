import { inject, injectable } from 'tsyringe';
import type { UserRepository } from '../../domain/repositories/user-repository.js';
import type { RefreshSessionRepository } from '../../domain/repositories/refresh-session-repository.js';
import type { PasswordHasher, AccessTokenService, GoogleIdentityVerifier, EmailSender, Logger, AuthConfiguration } from '../ports/security.js';
import { TOKENS } from '../ports/tokens.js';
import { ConflictError, UnauthorizedError, NotFoundError, ServiceUnavailableError, ForbiddenError } from '../../domain/errors/app-error.js';
import { createOpaqueToken, hashToken } from '../../shared/token-crypto.js';
import { toUserDto, type AuthResult } from '../dto/user-dto.js';
import type { ProfileUpdate, User } from '../../domain/entities/user.js';

const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

@injectable()
export class AuthUseCases {
  constructor(
    @inject(TOKENS.UserRepository) private readonly users: UserRepository,
    @inject(TOKENS.RefreshSessionRepository) private readonly sessions: RefreshSessionRepository,
    @inject(TOKENS.PasswordHasher) private readonly passwords: PasswordHasher,
    @inject(TOKENS.AccessTokenService) private readonly accessTokens: AccessTokenService,
    @inject(TOKENS.GoogleIdentityVerifier) private readonly google: GoogleIdentityVerifier,
    @inject(TOKENS.EmailSender) private readonly email: EmailSender,
    @inject(TOKENS.AuthConfiguration) private readonly config: AuthConfiguration,
    @inject(TOKENS.Logger) private readonly logger: Logger
  ) {}

  async register(input: { email: string; name: string; password: string }): Promise<{ user: ReturnType<typeof toUserDto> }> {
    if (!this.email.isAvailable()) throw new ServiceUnavailableError();
    const email = input.email.trim().toLowerCase();
    if (await this.users.findByEmail(email)) throw new ConflictError('An account with this email already exists');
    const user = await this.users.create({
      email,
      name: input.name.trim(),
      passwordHash: await this.passwords.hash(input.password)
    });
    const token = createOpaqueToken();
    await this.users.setEmailVerification(user.id, hashToken(token), new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS));
    await this.email.sendVerification(user.email, token);
    this.logger.info('User registered', { userId: user.id });
    return { user: toUserDto(user) };
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const user = await this.users.findByEmail(input.email.trim().toLowerCase());
    if (!user?.passwordHash || !(await this.passwords.verify(user.passwordHash, input.password))) {
      throw new UnauthorizedError('Invalid email or password');
    }
    if (!user.emailVerifiedAt) throw new UnauthorizedError('Email address is not verified');
    return this.createAuthResult(user);
  }

  async googleLogin(idToken: string): Promise<AuthResult> {
    const identity = await this.google.verify(idToken);
    if (!identity.emailVerified) throw new UnauthorizedError('Google account email must be verified');
    let user = await this.users.findByGoogleSubject(identity.subject);
    if (!user) {
      user = await this.users.findByEmail(identity.email);
      if (user) {
        user = user.googleSubject ? null : await this.users.linkGoogleAccount(user.id, identity.subject, new Date());
      } else {
        user = await this.users.create({
          email: identity.email,
          name: identity.name,
          passwordHash: null,
          googleSubject: identity.subject
        });
        user = await this.users.linkGoogleAccount(user.id, identity.subject, new Date());
      }
    }
    if (!user) throw new ConflictError('This email is already linked to another Google account');
    return this.createAuthResult(user);
  }

  async refresh(rawToken: string): Promise<AuthResult> {
    const now = new Date();
    const session = await this.sessions.consume(hashToken(rawToken), now);
    if (!session) throw new UnauthorizedError('Refresh token is invalid or expired');
    const user = await this.users.findById(session.userId);
    if (!user) throw new UnauthorizedError('Refresh token is invalid or expired');
    return this.createAuthResult(user);
  }

  async logout(rawToken?: string): Promise<void> {
    if (rawToken) await this.sessions.revoke(hashToken(rawToken), new Date());
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.users.findByEmail(email.trim().toLowerCase());
    if (!user || !this.email.isAvailable()) return;
    const token = createOpaqueToken();
    await this.users.setPasswordReset(user.id, hashToken(token), new Date(Date.now() + RESET_TOKEN_TTL_MS));
    try {
      await this.email.sendPasswordReset(user.email, token);
    } catch (error) {
      this.logger.warn('Password reset email delivery failed', {
        userId: user.id,
        errorName: error instanceof Error ? error.name : 'UnknownError'
      });
    }
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const user = await this.users.resetPassword(hashToken(token), await this.passwords.hash(password), new Date());
    if (!user) throw new UnauthorizedError('Password reset token is invalid or expired');
    await this.sessions.revokeAllForUser(user.id, new Date());
  }

  async verifyEmail(token: string): Promise<void> {
    const user = await this.users.verifyEmail(hashToken(token), new Date());
    if (!user) throw new UnauthorizedError('Email verification token is invalid or expired');
  }

  async resendVerification(email: string): Promise<void> {
    const user = await this.users.findByEmail(email.trim().toLowerCase());
    if (!user || user.emailVerifiedAt || !this.email.isAvailable()) return;
    const token = createOpaqueToken();
    await this.users.setEmailVerification(user.id, hashToken(token), new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS));
    try {
      await this.email.sendVerification(user.email, token);
    } catch (error) {
      this.logger.warn('Verification email delivery failed', {
        userId: user.id,
        errorName: error instanceof Error ? error.name : 'UnknownError'
      });
    }
  }

  private async createAuthResult(user: User): Promise<AuthResult> {
    if (user.accountStatus !== 'ACTIVE') throw new ForbiddenError('This account is not active');
    const rawRefreshToken = createOpaqueToken();
    await this.sessions.create(
      user.id,
      hashToken(rawRefreshToken),
      new Date(Date.now() + this.config.refreshTokenTtlDays * 24 * 60 * 60 * 1000)
    );
    return {
      accessToken: this.accessTokens.issue(user.id, user.role),
      refreshToken: rawRefreshToken,
      user: toUserDto(user)
    };
  }
}

@injectable()
export class ProfileUseCases {
  constructor(@inject(TOKENS.UserRepository) private readonly users: UserRepository) {}

  async getProfile(userId: string): Promise<ReturnType<typeof toUserDto>> {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return toUserDto(user);
  }

  async updateProfile(userId: string, input: ProfileUpdate): Promise<ReturnType<typeof toUserDto>> {
    const user = await this.users.updateProfile(userId, input);
    return toUserDto(user);
  }
}
