import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,                      // imports explícitos de describe/it/expect
    globalSetup: './test/global-setup.ts', // crea y migra la DB de test una vez
    setupFiles: ['./test/setup-env.ts'],   // carga .env.test en cada fichero
    fileParallelism: false,              // todos los ficheros comparten la misma DB de test
    coverage: { provider: 'v8', include: ['src/**'], exclude: ['src/playground/**', 'src/seed-manual.ts', 'src/server.ts', 'src/crud.ts'] },
  },
});
