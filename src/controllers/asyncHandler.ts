import type { Request, RequestHandler, Response } from 'express';

/** Express 4 no captura promesas rechazadas: esto las lleva al manejador de errores. */
export const asyncHandler =
  (handler: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    handler(req, res).catch(next);
  };
