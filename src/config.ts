import 'dotenv/config';
import { z } from 'zod';

// Si falta una variable o es insegura, la app no arranca (mejor que un 500 a medianoche).
const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  // Orígenes del frontend autorizados por CORS, separados por comas
  CORS_ORIGINS: z.string().default('http://localhost:5173').transform((s) => s.split(',').map((o) => o.trim())),
  // Nº de proxies delante de la API (load balancer, nginx…). 0 en local.
  // Sin esto, detrás de un proxy todas las peticiones parecen venir de la misma IP
  // y el rate limit bloquearía a todo el mundo a la vez.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

export const config = envSchema.parse(process.env);
