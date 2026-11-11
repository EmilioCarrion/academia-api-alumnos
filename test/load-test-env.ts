import { config } from 'dotenv';

// Carga .env.test por encima de cualquier variable ya definida y se niega a
// seguir si la URL no apunta a una base de datos *_test: los tests hacen
// deleteMany() y no queremos vaciar la base de datos de desarrollo.
export function loadTestEnv() {
  config({ path: '.env.test', override: true, quiet: true });
  const url = process.env.DATABASE_URL ?? '';
  if (!/\/\w+_test(\?|$)/.test(url)) {
    throw new Error(`DATABASE_URL de test no termina en _test: "${url}". Revisa .env.test`);
  }
  return url;
}
