import type { UserRole } from '../../domain/entities/user.js';

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(hash: string, password: string): Promise<boolean>;
}

export interface AccessTokenService {
  issue(userId: string, role: UserRole): string;
  verify(token: string): { userId: string; role: UserRole };
}

export interface GoogleIdentityVerifier {
  verify(idToken: string): Promise<{ subject: string; email: string; name: string; emailVerified: boolean }>;
}

export interface EmailSender {
  isAvailable(): boolean;
  sendVerification(to: string, token: string): Promise<void>;
  sendPasswordReset(to: string, token: string): Promise<void>;
}

export interface AuthConfiguration {
  refreshTokenTtlDays: number;
}

export interface Logger {
  info(message: string, data?: Record<string, unknown>): void;
  warn(message: string, data?: Record<string, unknown>): void;
  error(message: string, data?: Record<string, unknown>): void;
}

