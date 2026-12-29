import type { ErrorRequestHandler, RequestHandler } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../errors';

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Esa ruta no existe.' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
  } else if (error instanceof ZodError) {
    res.status(400).json({
      message: error.issues[0]?.message ?? 'Revisa los datos.',
      fields: error.flatten().fieldErrors,
    });
  } else if (error instanceof MulterError) {
    const tooBig = error.code === 'LIMIT_FILE_SIZE';
    res.status(400).json({ message: tooBig ? 'La foto no puede pasar de 4 MB.' : 'No pudimos leer la foto.' });
  } else if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'El cuerpo de la petición no es JSON válido.' });
  } else {
    console.error(error);
    res.status(500).json({ message: 'Algo falló de nuestro lado. Intenta de nuevo.' });
  }
};
