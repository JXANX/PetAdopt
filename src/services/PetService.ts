import { conflict, notFound } from '../errors';
import { AdoptionRequestRepository } from '../repositories/AdoptionRequestRepository';
import { PetFilters, PetRepository } from '../repositories/PetRepository';
import type { PetInput } from '../schemas';

export class PetService {
  constructor(
    private readonly pets = new PetRepository(),
    private readonly requests = new AdoptionRequestRepository(),
  ) {}

  list(filters: PetFilters) {
    return this.pets.findAll(filters);
  }

  async get(id: number) {
    const pet = await this.pets.findById(id);
    if (!pet) throw notFound('No encontramos esa mascota.');
    return pet;
  }

  create(data: PetInput, photoUrl?: string) {
    return this.pets.create({ ...data, photoUrl: photoUrl ?? null });
  }

  async update(id: number, data: PetInput, photoUrl?: string) {
    const pet = await this.get(id);
    return pet.update({ ...data, ...(photoUrl && { photoUrl }) });
  }

  async remove(id: number) {
    const pet = await this.get(id);
    if (await this.requests.countByPet(id)) {
      throw conflict(`${pet.name} tiene solicitudes registradas y no se puede eliminar.`);
    }
    await pet.destroy();
  }

  async statistics() {
    const counts = await this.pets.countByStatus();
    return { ...counts, total: counts.available + counts.pending + counts.adopted };
  }
}
