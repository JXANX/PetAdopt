import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as adoptions from '../controllers/AdoptionController';
import * as auth from '../controllers/AuthController';
import * as pets from '../controllers/PetController';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { apiNotFound } from '../middleware/errors';
import { uploadPhoto } from '../middleware/upload';

export function createRoutes() {
  const router = Router();
  const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { message: 'Demasiados intentos. Espera unos minutos.' },
  });

  router.post('/register', authLimit, auth.register);
  router.post('/login', authLimit, auth.login);
  router.get('/me', requireAuth, auth.getProfile);
  router.put('/me', requireAuth, auth.updateProfile);

  router.get('/pets', pets.listPets);
  router.get('/pets/statistics', pets.getStatistics);
  router.get('/pets/:id', pets.getPet);
  router.post('/pets', requireAuth, requireAdmin, uploadPhoto, pets.createPet);
  router.put('/pets/:id', requireAuth, requireAdmin, uploadPhoto, pets.updatePet);
  router.delete('/pets/:id', requireAuth, requireAdmin, pets.deletePet);

  router.post('/adoptions', requireAuth, adoptions.createAdoption);
  router.get('/adoptions/mine', requireAuth, adoptions.listMyAdoptions);
  router.get('/adoptions', requireAuth, requireAdmin, adoptions.listAdoptions);
  router.patch('/adoptions/:id', requireAuth, requireAdmin, adoptions.decideAdoption);

  router.use(apiNotFound);
  return router;
}
