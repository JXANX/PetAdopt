import { startEmbeddedDatabase } from './db/embedded';

const DEMO_ADMIN = { username: 'refugio', password: 'demo-refugio' };

async function main() {
  await startEmbeddedDatabase(54329);
  const { seed } = await import('./db/seed');
  await seed(DEMO_ADMIN);
  await import('./index');
  console.log(`Cuenta del refugio: ${DEMO_ADMIN.username} / ${DEMO_ADMIN.password}`);
}

main();
