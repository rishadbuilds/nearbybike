import { injectable } from 'tsyringe';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../domain/errors/app-error.js';
import type { GoogleIdentityVerifier } from '../../application/ports/security.js';

@injectable()
export class GoogleIdentityTokenVerifier implements GoogleIdentityVerifier {
  private readonly client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

  async verify(idToken: string): Promise<{ subject: string; email: string; name: string; emailVerified: boolean }> {
    if (!env.GOOGLE_CLIENT_ID) throw new UnauthorizedError('Google sign-in is not configured');
    try {
      const ticket = await this.client.verifyIdToken({ idToken, audience: env.GOOGLE_CLIENT_ID });
      const payload = ticket.getPayload();
      if (!payload?.sub || !payload.email || !payload.name || !payload.email_verified) {
        throw new UnauthorizedError('Google account email must be verified');
      }
      return { subject: payload.sub, email: payload.email.toLowerCase(), name: payload.name, emailVerified: true };
    } catch {
      throw new UnauthorizedError('Invalid Google identity token');
    }
  }
}
