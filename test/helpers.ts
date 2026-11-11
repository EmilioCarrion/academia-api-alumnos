import jwt from 'jsonwebtoken';
import { prisma } from '../src/db.js';
import type { AuthPayload } from '../src/middlewares/require-auth.js';
import { hashPassword } from '../src/services/password.js';

// Borra en orden inverso a las FKs: primero lo que apunta a otras tablas.
export async function resetDb() {
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
}

export function generateTestToken(payload: AuthPayload) {
  return jwt.sign(payload, process.env.JWT_SECRET!, { algorithm: 'HS256', expiresIn: '1h' });
}

let seq = 0;
export async function createUser(role: AuthPayload['role'], password = 'Passw0rd!') {
  seq++;
  const user = await prisma.user.create({
    data: { email: `${role.toLowerCase()}${seq}@test.dev`, name: `${role} ${seq}`, role, password: await hashPassword(password) },
  });
  return { user, token: generateTestToken({ sub: String(user.id), role }), password };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
