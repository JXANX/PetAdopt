import '../models/AdoptionRequest';
import { sequelize } from '../config/database';
import { Pet } from '../models/Pet';
import { User } from '../models/User';
import { hashPassword } from '../services/AuthService';
import { samplePets } from './samplePets';

/** Agrega lo que falte. No borra ni modifica datos existentes. */
export async function seed(admin: { username: string; password: string }) {
  await sequelize.sync();
  await User.findOrCreate({
    where: { username: admin.username },
    defaults: {
      username: admin.username,
      passwordHash: await hashPassword(admin.password),
      email: null,
      phone: null,
      role: 'admin',
    },
  });
  if ((await Pet.count()) === 0) await Pet.bulkCreate(samplePets);
}

if (require.main === module) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    console.error('Define ADMIN_USERNAME y ADMIN_PASSWORD antes de cargar los datos.');
    process.exit(1);
  }
  seed({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD })
    .then(() => console.log('Datos de ejemplo listos.'))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}
