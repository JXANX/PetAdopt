import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import './models/AdoptionRequest';
import { errorHandler } from './middleware/errors';
import { UPLOADS_DIR } from './middleware/upload';
import { createRoutes } from './routes';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  if (env.CORS_ORIGIN) app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json({ limit: '20kb' }));

  app.use('/api', createRoutes());
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use(express.static(path.join(__dirname, '../frontend'), { extensions: ['html'] }));

  app.use(errorHandler);
  return app;
}
