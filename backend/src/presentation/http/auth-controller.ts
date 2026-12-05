import { inject, injectable } from 'tsyringe';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { AuthUseCases } from '../../application/use-cases/auth-use-cases.js';
import { env } from '../../config/env.js';

const emailSchema = z.string().email().max(254);
const passwordSchema = z.string().min(12).max(128);
const registrationSchema = z.object({
  email: emailSchema,
  name: z.string().trim().min(1).max(100),
  password: passwordSchema
}).strict();
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128)
}).strict();
const googleSchema = z.object({ idToken: z.string().min(1).max(8192) }).strict();
const tokenSchema = z.object({ token: z.string().min(20).max(512) }).strict();
const resetSchema = tokenSchema.extend({ password: passwordSchema }).strict();

@injectable()
export class AuthController {
  constructor(@inject(AuthUseCases) private readonly auth: AuthUseCases) {}

  async register(request: Request, response: Response): Promise<void> {
    const input = registrationSchema.parse(request.body);
    response.status(201).json(await this.auth.register(input));
  }

  async login(request: Request, response: Response): Promise<void> {
    const input = loginSchema.parse(request.body);
    const result = await this.auth.login(input);
    this.sendAuth(response, result);
  }

  async google(request: Request, response: Response): Promise<void> {
    const input = googleSchema.parse(request.body);
    const result = await this.auth.googleLogin(input.idToken);
    this.sendAuth(response, result);
  }

  async refresh(request: Request, response: Response): Promise<void> {
    const token = request.cookies?.[env.COOKIE_NAME] as string | undefined;
    if (!token) {
      response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Refresh token is required' } });
      return;
    }
    const result = await this.auth.refresh(token);
    this.sendAuth(response, result);
  }

  async logout(request: Request, response: Response): Promise<void> {
    const token = request.cookies?.[env.COOKIE_NAME] as string | undefined;
    await this.auth.logout(token);
    response.clearCookie(env.COOKIE_NAME, this.cookieOptions());
    response.status(204).end();
  }

  async forgotPassword(request: Request, response: Response): Promise<void> {
    const input = z.object({ email: emailSchema }).strict().parse(request.body);
    await this.auth.requestPasswordReset(input.email);
    response.status(202).json({ message: 'If an account exists, password reset instructions will be sent.' });
  }

  async resetPassword(request: Request, response: Response): Promise<void> {
    const input = resetSchema.parse(request.body);
    await this.auth.resetPassword(input.token, input.password);
    response.status(204).end();
  }

  async verifyEmail(request: Request, response: Response): Promise<void> {
    const input = tokenSchema.parse(request.body);
    await this.auth.verifyEmail(input.token);
    response.status(204).end();
  }

  async resendVerification(request: Request, response: Response): Promise<void> {
    const input = z.object({ email: emailSchema }).strict().parse(request.body);
    await this.auth.resendVerification(input.email);
    response.status(202).json({ message: 'If the account requires verification, instructions will be sent.' });
  }

  private sendAuth(response: Response, result: Awaited<ReturnType<AuthUseCases['login']>>): void {
    const { refreshToken, ...body } = result;
    response.cookie(env.COOKIE_NAME, refreshToken, {
      ...this.cookieOptions(),
      maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
    });
    response.status(200).json(body);
  }

  private cookieOptions(): { httpOnly: true; secure: boolean; sameSite: 'lax'; path: string } {
    return {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth'
    };
  }
}
