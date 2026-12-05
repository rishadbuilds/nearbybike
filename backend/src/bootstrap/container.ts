import 'reflect-metadata';
import { container } from 'tsyringe';
import { TOKENS } from '../application/ports/tokens.js';
import { MongoUserRepository } from '../infrastructure/repositories/mongo-user-repository.js';
import { MongoRefreshSessionRepository } from '../infrastructure/repositories/mongo-refresh-session-repository.js';
import { Argon2PasswordHasher } from '../infrastructure/services/argon2-password-hasher.js';
import { JwtAccessTokenService } from '../infrastructure/services/jwt-access-token-service.js';
import { GoogleIdentityTokenVerifier } from '../infrastructure/services/google-identity-verifier.js';
import { ConfiguredEmailSender } from '../infrastructure/services/email-sender.js';
import { PinoLogger } from '../infrastructure/services/pino-logger.js';
import { env } from '../config/env.js';

container.registerSingleton(TOKENS.UserRepository, MongoUserRepository);
container.registerSingleton(TOKENS.RefreshSessionRepository, MongoRefreshSessionRepository);
container.registerSingleton(TOKENS.PasswordHasher, Argon2PasswordHasher);
container.registerSingleton(TOKENS.AccessTokenService, JwtAccessTokenService);
container.registerSingleton(TOKENS.GoogleIdentityVerifier, GoogleIdentityTokenVerifier);
container.registerSingleton(TOKENS.EmailSender, ConfiguredEmailSender);
container.registerInstance(TOKENS.AuthConfiguration, {
  refreshTokenTtlDays: env.REFRESH_TOKEN_TTL_DAYS
});
container.registerSingleton(TOKENS.Logger, PinoLogger);

export { container };
