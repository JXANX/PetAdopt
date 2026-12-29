import {
  CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Pet } from './Pet';
import { User } from './User';

export type Decision = 'approved' | 'rejected';
export type RequestStatus = 'pending' | Decision;

export class AdoptionRequest extends Model<
  InferAttributes<AdoptionRequest>,
  InferCreationAttributes<AdoptionRequest>
> {
  declare id: CreationOptional<number>;
  declare petId: ForeignKey<number>;
  declare userId: ForeignKey<number>;
  declare message: string;
  declare status: CreationOptional<RequestStatus>;
  declare requestDate: CreationOptional<Date>;
  declare responseDate: CreationOptional<Date | null>;
}

AdoptionRequest.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    petId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    requestDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    responseDate: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'adoption_requests' },
);

Pet.hasMany(AdoptionRequest, { foreignKey: 'petId', onDelete: 'RESTRICT' });
AdoptionRequest.belongsTo(Pet, { foreignKey: 'petId' });
User.hasMany(AdoptionRequest, { foreignKey: 'userId', onDelete: 'RESTRICT' });
AdoptionRequest.belongsTo(User, { foreignKey: 'userId' });
