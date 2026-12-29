import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { forbidden, unauthorized } from '../errors';
import type { Role } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      user: { id: number; role: Role };
    }
  }
}

const claims = z.object({ sub: z.coerce.number().int(), role: z.enum(['admin', 'user']) });

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw unauthorized('Inicia sesión para continuar.');
  try {
    const { sub, role } = claims.parse(jwt.verify(token, env.JWT_SECRET));
    req.user = { id: sub, role };
  } catch {
    throw unauthorized('Tu sesión venció. Vuelve a entrar.');
  }
  next();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user.role !== 'admin') throw forbidden('Solo el equipo del refugio puede hacer esto.');
  next();
};
