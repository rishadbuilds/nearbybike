import { Schema, model, type InferSchemaType } from 'mongoose';

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  name: { type: String, required: true, trim: true },
  phoneNumber: { type: String, default: null, trim: true },
  profilePictureUrl: { type: String, default: null, trim: true },
  address: { type: String, default: null, trim: true },
  city: { type: String, default: null, trim: true },
  state: { type: String, default: null, trim: true },
  country: { type: String, default: null, trim: true },
  phoneVerificationStatus: { type: String, enum: ['UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED'], default: 'UNVERIFIED', required: true },
  kycVerificationStatus: { type: String, enum: ['NOT_SUBMITTED', 'PENDING', 'VERIFIED', 'REJECTED'], default: 'NOT_SUBMITTED', required: true },
  accountStatus: { type: String, enum: ['ACTIVE', 'SUSPENDED', 'CLOSED'], default: 'ACTIVE', required: true },
  passwordHash: { type: String, default: null, select: false },
  googleSubject: { type: String, default: null, unique: true, sparse: true },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER', required: true },
  emailVerifiedAt: { type: Date, default: null },
  passwordResetTokenHash: { type: String, default: null, select: false },
  passwordResetExpiresAt: { type: Date, default: null, select: false },
  emailVerificationTokenHash: { type: String, default: null, select: false },
  emailVerificationExpiresAt: { type: Date, default: null, select: false }
}, { timestamps: true, versionKey: false });

export type UserDocument = InferSchemaType<typeof userSchema>;
export const UserModel = model('User', userSchema);
