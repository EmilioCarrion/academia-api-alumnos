import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { createUser, resetDb } from './helpers.js';

beforeEach(resetDb);

describe('POST /api/v1/auth/login', () => {
  it('devuelve un token con credenciales correctas', async () => {
    const { user, password } = await createUser('STUDENT');

    const res = await request(app).post('/api/v1/auth/login').send({ email: user.email, password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('mismo 401 y mismo mensaje si falla el email o la contraseña', async () => {
    const { user } = await createUser('STUDENT');

    const wrongPassword = await request(app).post('/api/v1/auth/login').send({ email: user.email, password: 'mala' });
    const wrongEmail = await request(app).post('/api/v1/auth/login').send({ email: 'nadie@test.dev', password: 'mala' });

    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.status).toBe(401);
    expect(wrongEmail.body).toEqual(wrongPassword.body);
  });
});
