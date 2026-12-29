import { randomBytes } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

/**
 * Levanta un PostgreSQL en memoria (PGlite) y apunta la configuración hacia él.
 * Debe ejecutarse antes de importar cualquier módulo que lea `config/env`.
 */
export async function startEmbeddedDatabase(port: number) {
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' });
  await server.start();

  process.env.DATABASE_URL = `postgres://postgres:postgres@127.0.0.1:${port}/postgres`;
  process.env.DATABASE_SSL = 'false';
  process.env.DATABASE_POOL_MAX = '1'; // PGlite atiende una sola conexión
  process.env.JWT_SECRET = randomBytes(32).toString('hex');

  return async () => {
    await server.stop();
    await db.close();
  };
}
