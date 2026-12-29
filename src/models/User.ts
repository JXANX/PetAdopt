import {
  CreationOptional, DataTypes, InferAttributes, InferCreationAttributes, Model,
} from 'sequelize';
import { sequelize } from '../config/database';

export type Role = 'admin' | 'user';

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare username: string;
  declare passwordHash: string;
  declare email: string | null;
  declare phone: string | null;
  declare role: CreationOptional<Role>;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    username: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    // Se conserva el nombre de columna original.
    passwordHash: { type: DataTypes.STRING, allowNull: false, field: 'password' },
    email: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    role: { type: DataTypes.ENUM('admin', 'user'), allowNull: false, defaultValue: 'user' },
  },
  { sequelize, tableName: 'users' },
);
