import { CreationAttributes, Transaction, WhereOptions } from 'sequelize';
import { Pet, PetStatus, Species } from '../models/Pet';

export interface PetFilters {
  species?: Species;
  status?: PetStatus;
}

export class PetRepository {
  findAll({ species, status }: PetFilters = {}) {
    const where: WhereOptions<Pet> = {
      ...(species && { species }),
      ...(status && { status }),
    };
    return Pet.findAll({ where, order: [['id', 'ASC']] });
  }

  findById(id: number) {
    return Pet.findByPk(id);
  }

  create(data: CreationAttributes<Pet>) {
    return Pet.create(data);
  }

  /**
   * Cambia el estado solo si la mascota sigue en `from`. La condición viaja en el
   * UPDATE, así que de dos peticiones simultáneas únicamente una lo consigue.
   */
  async transition(id: number, from: PetStatus, to: PetStatus, transaction: Transaction) {
    const [changed] = await Pet.update(
      { status: to },
      { where: { id, status: from }, transaction },
    );
    return changed === 1;
  }

  async countByStatus(): Promise<Record<PetStatus, number>> {
    const rows = await Pet.count({ group: ['status'] });
    const counts = { available: 0, pending: 0, adopted: 0 };
    for (const row of rows) counts[row.status as PetStatus] = Number(row.count);
    return counts;
  }
}
