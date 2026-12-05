import { injectable } from 'tsyringe';
import type { RefreshSession } from '../../domain/entities/refresh-session.js';
import type { RefreshSessionRepository } from '../../domain/repositories/refresh-session-repository.js';
import { RefreshSessionModel } from '../database/refresh-session-model.js';

type SessionRecord = {
  _id: { toString(): string };
  userId: { toString(): string };
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  createdAt: Date;
};

const toDomain = (session: SessionRecord): RefreshSession => ({
  id: session._id.toString(),
  userId: session.userId.toString(),
  tokenHash: session.tokenHash,
  expiresAt: session.expiresAt,
  revokedAt: session.revokedAt ?? null,
  createdAt: session.createdAt
});

@injectable()
export class MongoRefreshSessionRepository implements RefreshSessionRepository {
  async create(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshSession> {
    const record = await RefreshSessionModel.create({ userId, tokenHash, expiresAt });
    return toDomain(record.toObject() as unknown as SessionRecord);
  }

  async consume(tokenHash: string, now: Date): Promise<RefreshSession | null> {
    const record = await RefreshSessionModel.findOneAndUpdate(
      { tokenHash, revokedAt: null, expiresAt: { $gt: now } },
      { $set: { revokedAt: now } },
      { new: false }
    ).lean<SessionRecord>().exec();
    return record ? toDomain(record) : null;
  }

  async revoke(tokenHash: string, now: Date): Promise<void> {
    await RefreshSessionModel.updateOne({ tokenHash, revokedAt: null }, { $set: { revokedAt: now } }).exec();
  }

  async revokeAllForUser(userId: string, now: Date): Promise<void> {
    await RefreshSessionModel.updateMany({ userId, revokedAt: null }, { $set: { revokedAt: now } }).exec();
  }
}
