import { injectable } from 'tsyringe';
import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../../config/env.js';
import { ServiceUnavailableError } from '../../domain/errors/app-error.js';
import type { EmailSender } from '../../application/ports/security.js';
import { logger } from './pino-logger.js';

@injectable()
export class ConfiguredEmailSender implements EmailSender {
  private readonly transporter: Transporter | null = env.EMAIL_MODE === 'smtp'
    ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
    })
    : null;

  isAvailable(): boolean {
    return this.transporter !== null || env.EMAIL_MODE === 'console';
  }

  async sendVerification(to: string, token: string): Promise<void> {
    const link = `${env.APP_BASE_URL}/verify-email?token=${encodeURIComponent(token)}`;
    await this.send(to, 'Verify your NearbyBike email', `Verify your email address: ${link}`);
  }

  async sendPasswordReset(to: string, token: string): Promise<void> {
    const link = `${env.APP_BASE_URL}/reset-password?token=${encodeURIComponent(token)}`;
    await this.send(to, 'Reset your NearbyBike password', `Reset your password: ${link}`);
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    if (env.EMAIL_MODE === 'console') {
      logger.info({ to, subject, text }, 'Development email');
      return;
    }
    if (!this.transporter) throw new ServiceUnavailableError();
    await this.transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text });
  }
}
