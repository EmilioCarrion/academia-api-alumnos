import { execSync } from 'node:child_process';
import pg from 'pg';
import { loadTestEnv } from './load-test-env.js';

// Se ejecuta UNA vez antes de toda la suite: crea la DB de test si no existe
// y le aplica las migraciones (migrate deploy: sin preguntas, como en CI).
export default async function setup() {
  const url = loadTestEnv();
  const dbName = new URL(url).pathname.slice(1);

  const admin = new pg.Client({ connectionString: url.replace(`/${dbName}`, '/postgres') });
  await admin.connect();
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (!rowCount) await admin.query(`CREATE DATABASE "${dbName}"`); // nombre validado por loadTestEnv
  await admin.end();

  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
}
