import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().default(3001),
  DATABASE_URL: z.string().url(),
  DATABASE_SSL: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  DATABASE_POOL_MAX: z.coerce.number().int().positive().default(5),
  JWT_SECRET: z.string().min(32, 'usa al menos 32 caracteres'),
  CORS_ORIGIN: z.string().optional().transform((v) => v || undefined),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  throw new Error(`Configuración inválida:\n${problems.join('\n')}`);
}

export const env = parsed.data;
