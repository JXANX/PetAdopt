import { createApp } from './app';
import { sequelize } from './config/database';
import { env } from './config/env';

async function main() {
  await sequelize.authenticate();
  await sequelize.sync();
  createApp().listen(env.PORT, () => {
    console.log(`PetAdopt en http://localhost:${env.PORT}`);
  });
}

main().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exit(1);
});
