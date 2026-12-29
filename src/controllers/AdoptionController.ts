import { adoptionSchema, decisionSchema, idParam } from '../schemas';
import { AdoptionService } from '../services/AdoptionService';
import { asyncHandler } from './asyncHandler';

const adoptions = new AdoptionService();

export const listAdoptions = asyncHandler(async (_req, res) => {
  res.json(await adoptions.listAll());
});

export const listMyAdoptions = asyncHandler(async (req, res) => {
  res.json(await adoptions.listByUser(req.user.id));
});

export const createAdoption = asyncHandler(async (req, res) => {
  const { petId, message } = adoptionSchema.parse(req.body);
  res.status(201).json(await adoptions.request(req.user.id, petId, message));
});

export const decideAdoption = asyncHandler(async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await adoptions.decide(id, decisionSchema.parse(req.body).status));
});
