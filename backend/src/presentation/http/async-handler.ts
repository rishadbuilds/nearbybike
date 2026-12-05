import type { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRoute = (request: Request, response: Response, next: NextFunction) => Promise<void>;

export const asyncHandler = (handler: AsyncRoute): RequestHandler =>
  (request, response, next) => { void handler(request, response, next).catch(next); };
