import type { User, UserRole } from '../../domain/entities/user.js';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  phoneNumber: string | null;
  profilePictureUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  role: UserRole;
  accountStatus: User['accountStatus'];
  phoneVerificationStatus: User['phoneVerificationStatus'];
  kycVerificationStatus: User['kycVerificationStatus'];
  emailVerified: boolean;
  createdAt: string;
}

export const toUserDto = (user: User): UserDto => ({
  id: user.id,
  email: user.email,
  name: user.name,
  phoneNumber: user.phoneNumber,
  profilePictureUrl: user.profilePictureUrl,
  address: user.address,
  city: user.city,
  state: user.state,
  country: user.country,
  role: user.role,
  accountStatus: user.accountStatus,
  phoneVerificationStatus: user.phoneVerificationStatus,
  kycVerificationStatus: user.kycVerificationStatus,
  emailVerified: user.emailVerifiedAt !== null,
  createdAt: user.createdAt.toISOString()
});

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}
