import { injectable } from 'tsyringe';
import type { ProfileUpdate, User, AccountStatus, KycStatus, VerificationStatus } from '../../domain/entities/user.js';
import type { NewUser } from '../../domain/entities/user.js';
import type { UserRepository } from '../../domain/repositories/user-repository.js';
import { UserModel } from '../database/user-model.js';
import { NotFoundError } from '../../domain/errors/app-error.js';

type UserRecord = {
  _id: { toString(): string };
  email: string;
  name: string;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  phoneVerificationStatus?: VerificationStatus;
  kycVerificationStatus?: KycStatus;
  accountStatus?: AccountStatus;
  passwordHash?: string | null;
  googleSubject?: string | null;
  role: 'USER' | 'ADMIN';
  emailVerifiedAt?: Date | null;
  passwordResetTokenHash?: string | null;
  passwordResetExpiresAt?: Date | null;
  emailVerificationTokenHash?: string | null;
  emailVerificationExpiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

const toDomain = (record: UserRecord): User => ({
  id: record._id.toString(),
  email: record.email,
  name: record.name,
  phoneNumber: record.phoneNumber ?? null,
  profilePictureUrl: record.profilePictureUrl ?? null,
  address: record.address ?? null,
  city: record.city ?? null,
  state: record.state ?? null,
  country: record.country ?? null,
  phoneVerificationStatus: record.phoneVerificationStatus ?? 'UNVERIFIED',
  kycVerificationStatus: record.kycVerificationStatus ?? 'NOT_SUBMITTED',
  accountStatus: record.accountStatus ?? 'ACTIVE',
  passwordHash: record.passwordHash ?? null,
  googleSubject: record.googleSubject ?? null,
  role: record.role,
  emailVerifiedAt: record.emailVerifiedAt ?? null,
  passwordResetTokenHash: record.passwordResetTokenHash ?? null,
  passwordResetExpiresAt: record.passwordResetExpiresAt ?? null,
  emailVerificationTokenHash: record.emailVerificationTokenHash ?? null,
  emailVerificationExpiresAt: record.emailVerificationExpiresAt ?? null,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt
});

@injectable()
export class MongoUserRepository implements UserRepository {
  async create(input: NewUser): Promise<User> {
    const record = await UserModel.create({
      ...input,
      email: input.email.toLowerCase(),
      role: 'USER'
    });
    const plain = record.toObject() as unknown as UserRecord;
    return toDomain(plain);
  }

  async findById(id: string): Promise<User | null> {
    const record = await UserModel.findById(id).lean<UserRecord>().exec();
    return record ? toDomain(record) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await UserModel.findOne({ email: email.toLowerCase() })
      .select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt +emailVerificationTokenHash +emailVerificationExpiresAt')
      .lean<UserRecord>().exec();
    return record ? toDomain(record) : null;
  }

  async findByGoogleSubject(subject: string): Promise<User | null> {
    const record = await UserModel.findOne({ googleSubject: subject }).lean<UserRecord>().exec();
    return record ? toDomain(record) : null;
  }

  async updateProfile(id: string, input: ProfileUpdate): Promise<User> {
    const updates: ProfileUpdate & { phoneVerificationStatus?: VerificationStatus } = { ...input };
    if (input.phoneNumber !== undefined) {
      const current = await UserModel.findById(id).select('phoneNumber').lean<{ phoneNumber?: string | null }>().exec();
      if (!current) throw new NotFoundError('User not found');
      if ((current.phoneNumber ?? null) !== input.phoneNumber) updates.phoneVerificationStatus = 'UNVERIFIED';
    }
    const record = await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean<UserRecord>().exec();
    if (!record) throw new NotFoundError('User not found');
    return toDomain(record);
  }

  async updateCredentials(id: string, passwordHash: string): Promise<User> {
    const record = await UserModel.findByIdAndUpdate(id, {
      $set: { passwordHash, emailVerifiedAt: new Date() },
      $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 }
    }, { new: true }).lean<UserRecord>().exec();
    if (!record) throw new Error('User disappeared during credential update');
    return toDomain(record);
  }

  async linkGoogleAccount(id: string, subject: string, verifiedAt: Date): Promise<User> {
    const record = await UserModel.findByIdAndUpdate(id, {
      $set: { googleSubject: subject, emailVerifiedAt: verifiedAt }
    }, { new: true }).lean<UserRecord>().exec();
    if (!record) throw new Error('User disappeared during Google linking');
    return toDomain(record);
  }

  async setEmailVerification(id: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await UserModel.updateOne({ _id: id }, {
      $set: { emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: expiresAt }
    }).exec();
  }

  async verifyEmail(tokenHash: string, verifiedAt: Date): Promise<User | null> {
    const record = await UserModel.findOneAndUpdate({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: { $gt: verifiedAt }
    }, {
      $set: { emailVerifiedAt: verifiedAt },
      $unset: { emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 }
    }, { new: true }).lean<UserRecord>().exec();
    return record ? toDomain(record) : null;
  }

  async setPasswordReset(id: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await UserModel.updateOne({ _id: id }, {
      $set: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt }
    }).exec();
  }

  async resetPassword(tokenHash: string, passwordHash: string, now: Date): Promise<User | null> {
    const record = await UserModel.findOneAndUpdate({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: now }
    }, {
      $set: { passwordHash },
      $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 }
    }, { new: true }).lean<UserRecord>().exec();
    return record ? toDomain(record) : null;
  }
}
