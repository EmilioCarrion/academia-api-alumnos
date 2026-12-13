import { config } from 'dotenv';

// Carga .env.test por encima de cualquier variable ya definida: los tests
// hacen deleteMany() y tienen que ir contra la base de datos de test.
export function loadTestEnv() {
  config({ path: '.env.test', override: true, quiet: true });
  return process.env.DATABASE_URL ?? '';
}
