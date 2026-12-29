import { randomUUID } from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { badRequest } from '../errors';

export const UPLOADS_DIR = path.join(__dirname, '../../uploads');

// La extensión sale del tipo permitido, nunca del nombre que envía el navegador.
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const uploadPhoto = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, done) => done(null, randomUUID() + EXTENSIONS[file.mimetype]),
  }),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    if (file.mimetype in EXTENSIONS) done(null, true);
    else done(badRequest('La foto debe ser JPG, PNG o WebP.'));
  },
}).single('photo');
