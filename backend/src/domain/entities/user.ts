export type UserRole = 'USER' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  name: string;
  phoneNumber: string | null;
  profilePictureUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  phoneVerificationStatus: VerificationStatus;
  kycVerificationStatus: KycStatus;
  accountStatus: AccountStatus;
  passwordHash: string | null;
  googleSubject: string | null;
  role: UserRole;
  emailVerifiedAt: Date | null;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
  emailVerificationTokenHash: string | null;
  emailVerificationExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewUser {
  email: string;
  name: string;
  passwordHash: string | null;
  googleSubject?: string;
}

export interface ProfileUpdate {
  name?: string;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}
