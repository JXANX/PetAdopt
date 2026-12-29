import { CreationAttributes, Transaction } from 'sequelize';
import { AdoptionRequest } from '../models/AdoptionRequest';
import { Pet } from '../models/Pet';
import { User } from '../models/User';

const petSummary = { model: Pet, attributes: ['id', 'name', 'species', 'breed', 'photoUrl', 'status'] };

export class AdoptionRequestRepository {
  findAll() {
    return AdoptionRequest.findAll({
      include: [petSummary, { model: User, attributes: ['username', 'email', 'phone'] }],
      order: [['requestDate', 'DESC']],
    });
  }

  findByUser(userId: number) {
    return AdoptionRequest.findAll({
      where: { userId },
      include: [petSummary],
      order: [['requestDate', 'DESC']],
    });
  }

  findById(id: number, transaction: Transaction) {
    return AdoptionRequest.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
  }

  countByPet(petId: number) {
    return AdoptionRequest.count({ where: { petId } });
  }

  create(data: CreationAttributes<AdoptionRequest>, transaction: Transaction) {
    return AdoptionRequest.create(data, { transaction });
  }
}
