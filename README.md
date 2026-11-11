# AcademIA — proyecto guía

API de una plataforma de cursos online, construida sesión a sesión en el bloque
**ORMs, APIs REST y Seguridad + Testing Backend** (EDEM).

## Requisitos

- Node.js ≥ 24
- Docker Desktop

## Arrancar

```bash
npm install
cp .env.example .env
docker compose up -d          # PostgreSQL 16 en localhost:5432
npx prisma migrate dev        # aplica migraciones
npx prisma generate           # Prisma 7: migrate ya NO genera el cliente
```

## Tests (sesión 6)

```bash
cp .env.test.example .env.test   # DB de test separada: academia_test
npm test                         # crea y migra la DB de test la primera vez
```

## Comprobar una práctica

Con la API arrancada (`npm run dev`), en otra terminal: `npx tsx checks/s3.ts`
(o `s4.ts`, `s5.ts`). Funciona en macOS, Linux y Windows. Cada rama trae el de su sesión.

## Usuarios de prueba (desde la sesión 4)

`npm run seed` crea: `marta@` y `pablo@` (INSTRUCTOR), `luis@`, `sara@` y
`omar@` (STUDENT), `admin@` (ADMIN), todos `@academia.dev` con contraseña
`Passw0rd!`.

## Ramas

Cada sesión tiene una rama de partida: `s1-start`, `s2-start`, … `s6-start`.
Si te has quedado atrás, haz checkout de la rama de la sesión y sigue desde ahí.
