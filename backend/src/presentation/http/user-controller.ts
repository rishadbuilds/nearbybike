import { inject, injectable } from 'tsyringe';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { ProfileUseCases } from '../../application/use-cases/auth-use-cases.js';
import type { ProfileUpdate } from '../../domain/entities/user.js';

@injectable()
export class UserController {
  constructor(@inject(ProfileUseCases) private readonly profiles: ProfileUseCases) {}

  async getProfile(request: Request, response: Response): Promise<void> {
    response.json({ user: await this.profiles.getProfile(request.auth!.userId) });
  }

  async updateProfile(request: Request, response: Response): Promise<void> {
    const parsed = z.object({
      name: z.string().trim().min(1).max(100).optional(),
      phoneNumber: z.string().trim().regex(/^\+[1-9]\d{7,14}$/).nullable().optional(),
      profilePictureUrl: z.string().url().max(2048).nullable().optional(),
      address: z.string().trim().max(250).nullable().optional(),
      city: z.string().trim().max(100).nullable().optional(),
      state: z.string().trim().max(100).nullable().optional(),
      country: z.string().trim().max(100).nullable().optional()
    }).strict().refine((value) => Object.keys(value).length > 0, 'At least one profile field is required').parse(request.body);
    const input: ProfileUpdate = {};
    if (parsed.name !== undefined) input.name = parsed.name;
    if (parsed.phoneNumber !== undefined) input.phoneNumber = parsed.phoneNumber;
    if (parsed.profilePictureUrl !== undefined) input.profilePictureUrl = parsed.profilePictureUrl;
    if (parsed.address !== undefined) input.address = parsed.address;
    if (parsed.city !== undefined) input.city = parsed.city;
    if (parsed.state !== undefined) input.state = parsed.state;
    if (parsed.country !== undefined) input.country = parsed.country;
    response.json({ user: await this.profiles.updateProfile(request.auth!.userId, input) });
  }
}
