import type { Request } from 'express';
import { idParam, petFiltersSchema, petSchema } from '../schemas';
import { PetService } from '../services/PetService';
import { asyncHandler } from './asyncHandler';

const pets = new PetService();

const petId = (req: Request) => idParam.parse(req.params).id;
const photoUrl = (req: Request) => (req.file ? `/uploads/${req.file.filename}` : undefined);

export const listPets = asyncHandler(async (req, res) => {
  res.json(await pets.list(petFiltersSchema.parse(req.query)));
});

export const getPet = asyncHandler(async (req, res) => {
  res.json(await pets.get(petId(req)));
});

export const createPet = asyncHandler(async (req, res) => {
  res.status(201).json(await pets.create(petSchema.parse(req.body), photoUrl(req)));
});

export const updatePet = asyncHandler(async (req, res) => {
  res.json(await pets.update(petId(req), petSchema.parse(req.body), photoUrl(req)));
});

export const deletePet = asyncHandler(async (req, res) => {
  await pets.remove(petId(req));
  res.status(204).end();
});

export const getStatistics = asyncHandler(async (_req, res) => {
  res.json(await pets.statistics());
});
