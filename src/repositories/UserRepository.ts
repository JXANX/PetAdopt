import { CreationAttributes } from 'sequelize';
import { User } from '../models/User';

export class UserRepository {
  findById(id: number) {
    return User.findByPk(id);
  }

  findByUsername(username: string) {
    return User.findOne({ where: { username } });
  }

  create(data: CreationAttributes<User>) {
    return User.create(data);
  }
}
