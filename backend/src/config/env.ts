import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().regex(/^\d+[smhd]$/).default('15m').refine((value) => {
    const match = /^(\d+)([smhd])$/.exec(value);
    if (!match?.[1] || !match[2]) return false;
    const unitSeconds: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return Number(match[1]) * unitSeconds[match[2]]! <= 3600;
  }, 'Access token lifetime must not exceed one hour'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  CLIENT_ORIGINS: z.string()
    .transform((value) => value.split(',').map((origin) => origin.trim()))
    .pipe(z.array(z.string().url()).min(1)),
  COOKIE_NAME: z.string().min(1).default('nearbybike_refresh'),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  EMAIL_MODE: z.enum(['disabled', 'console', 'smtp']).default('disabled'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).transform((value) => value === 'true').default(false),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  EMAIL_FROM: z.string().optional().default(''),
  APP_BASE_URL: z.string().url()
}).superRefine((env, context) => {
  if (env.EMAIL_MODE === 'smtp') {
    for (const key of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'EMAIL_FROM'] as const) {
      if (!env[key]) context.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: 'Required when EMAIL_MODE=smtp' });
    }
  }
  if (env.EMAIL_MODE === 'console' && env.NODE_ENV !== 'development') {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['EMAIL_MODE'],
      message: 'Console email mode is only available in development'
    });
  }
});

export const env = envSchema.parse(process.env);
export type Environment = typeof env;



