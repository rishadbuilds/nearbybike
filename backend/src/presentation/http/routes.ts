import { Router } from 'express';
import { container } from 'tsyringe';
import { rateLimit } from 'express-rate-limit';
import { AuthController } from './auth-controller.js';
import { UserController } from './user-controller.js';
import { asyncHandler } from './async-handler.js';
import { requireAuth } from './auth-middleware.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts' } }
});

export const apiRouter = Router();
const auth = container.resolve(AuthController);
const users = container.resolve(UserController);
const authRouter = Router();
authRouter.use(authLimiter);
authRouter.post('/register', asyncHandler((req, res) => auth.register(req, res)));
authRouter.post('/login', asyncHandler((req, res) => auth.login(req, res)));
authRouter.post('/google', asyncHandler((req, res) => auth.google(req, res)));
authRouter.post('/refresh', asyncHandler((req, res) => auth.refresh(req, res)));
authRouter.post('/logout', asyncHandler((req, res) => auth.logout(req, res)));
authRouter.post('/forgot-password', asyncHandler((req, res) => auth.forgotPassword(req, res)));
authRouter.post('/reset-password', asyncHandler((req, res) => auth.resetPassword(req, res)));
authRouter.post('/verify-email', asyncHandler((req, res) => auth.verifyEmail(req, res)));
authRouter.post('/resend-verification', asyncHandler((req, res) => auth.resendVerification(req, res)));

apiRouter.use('/auth', authRouter);
apiRouter.get('/users/me', requireAuth, asyncHandler((req, res) => users.getProfile(req, res)));
apiRouter.patch('/users/me', requireAuth, asyncHandler((req, res) => users.updateProfile(req, res)));
