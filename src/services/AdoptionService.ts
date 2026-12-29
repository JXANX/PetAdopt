import { sequelize } from '../config/database';
import { conflict, notFound } from '../errors';
import type { Decision } from '../models/AdoptionRequest';
import { AdoptionRequestRepository } from '../repositories/AdoptionRequestRepository';
import { PetRepository } from '../repositories/PetRepository';

export class AdoptionService {
  constructor(
    private readonly requests = new AdoptionRequestRepository(),
    private readonly pets = new PetRepository(),
  ) {}

  listAll() {
    return this.requests.findAll();
  }

  listByUser(userId: number) {
    return this.requests.findByUser(userId);
  }

  /** Reserva la mascota y registra la solicitud, o no hace ninguna de las dos. */
  request(userId: number, petId: number, message: string) {
    return sequelize.transaction(async (transaction) => {
      const reserved = await this.pets.transition(petId, 'available', 'pending', transaction);
      if (!reserved) throw conflict('Esta mascota ya no está disponible.');
      return this.requests.create({ userId, petId, message }, transaction);
    });
  }

  /** Una decisión es definitiva: repetirla no debe volver a mover a la mascota. */
  decide(id: number, decision: Decision) {
    return sequelize.transaction(async (transaction) => {
      const request = await this.requests.findById(id, transaction);
      if (!request) throw notFound('No encontramos esa solicitud.');
      if (request.status !== 'pending') throw conflict('Esa solicitud ya tiene respuesta.');

      const petStatus = decision === 'approved' ? 'adopted' : 'available';
      await this.pets.transition(request.petId, 'pending', petStatus, transaction);
      return request.update({ status: decision, responseDate: new Date() }, { transaction });
    });
  }
}
