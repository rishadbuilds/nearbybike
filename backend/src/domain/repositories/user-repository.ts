import type { NewUser, ProfileUpdate, User } from '../entities/user.js';

export interface UserRepository {
  create(input: NewUser): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByGoogleSubject(subject: string): Promise<User | null>;
  updateProfile(id: string, input: ProfileUpdate): Promise<User>;
  updateCredentials(id: string, passwordHash: string): Promise<User>;
  linkGoogleAccount(id: string, subject: string, verifiedAt: Date): Promise<User>;
  setEmailVerification(id: string, tokenHash: string, expiresAt: Date): Promise<void>;
  verifyEmail(tokenHash: string, verifiedAt: Date): Promise<User | null>;
  setPasswordReset(id: string, tokenHash: string, expiresAt: Date): Promise<void>;
  resetPassword(tokenHash: string, passwordHash: string, now: Date): Promise<User | null>;
}
