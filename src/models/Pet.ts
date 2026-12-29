import {
  CreationOptional, DataTypes, InferAttributes, InferCreationAttributes, Model,
} from 'sequelize';
import { sequelize } from '../config/database';

export const SPECIES = ['perro', 'gato', 'otro'] as const;
export type Species = (typeof SPECIES)[number];
export type PetStatus = 'available' | 'pending' | 'adopted';

export class Pet extends Model<InferAttributes<Pet>, InferCreationAttributes<Pet>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare species: Species;
  declare breed: string | null;
  declare age: number;
  declare description: string | null;
  declare photoUrl: CreationOptional<string | null>;
  declare status: CreationOptional<PetStatus>;
}

Pet.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    species: { type: DataTypes.ENUM(...SPECIES), allowNull: false },
    breed: { type: DataTypes.STRING, allowNull: true },
    age: { type: DataTypes.INTEGER, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    photoUrl: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM('available', 'adopted', 'pending'),
      allowNull: false,
      defaultValue: 'available',
    },
  },
  { sequelize, tableName: 'pets' },
);
