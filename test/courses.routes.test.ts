import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { prisma } from '../src/db.js';
import { bearer, createUser, resetDb } from './helpers.js';

// Supertest llama a la app directamente: no hace falta app.listen() ni puerto.
beforeEach(resetDb);

describe('GET /api/v1/courses', () => {
  it('devuelve solo los cursos publicados', async () => {
    const { user } = await createUser('INSTRUCTOR');
    await prisma.course.createMany({
      data: [
        { title: 'Publicado', price: 10, published: true, instructorId: user.id },
        { title: 'Borrador', price: 10, published: false, instructorId: user.id },
      ],
    });

    const res = await request(app).get('/api/v1/courses');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Publicado');
  });

  it('no expone el email ni el hash del instructor', async () => {
    const { user } = await createUser('INSTRUCTOR');
    await prisma.course.create({ data: { title: 'Curso', price: 10, published: true, instructorId: user.id } });

    const res = await request(app).get('/api/v1/courses');

    expect(res.body[0].instructor).toEqual({ id: user.id, name: user.name });
  });

  it('responde 404 (no 500) a un curso inexistente', async () => {
    const res = await request(app).get('/api/v1/courses/99999');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/courses', () => {
  const body = { title: 'Nuevo curso', price: 49.99 };

  it('401 sin token', async () => {
    const res = await request(app).post('/api/v1/courses').send(body);
    expect(res.status).toBe(401);
  });

  it('403 si el token es de un STUDENT', async () => {
    const { token } = await createUser('STUDENT');
    const res = await request(app).post('/api/v1/courses').set(bearer(token)).send(body);
    expect(res.status).toBe(403);
  });

  it('201 como INSTRUCTOR, y el instructor es quien hace la petición', async () => {
    const { user, token } = await createUser('INSTRUCTOR');

    const res = await request(app).post('/api/v1/courses').set(bearer(token)).send(body);

    expect(res.status).toBe(201);
    expect(res.body.instructorId).toBe(user.id);
  });

  it('400 si el body trae campos no permitidos (mass assignment)', async () => {
    const { token } = await createUser('INSTRUCTOR');
    const res = await request(app).post('/api/v1/courses').set(bearer(token)).send({ ...body, instructorId: 1 });
    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/v1/courses/:id (ownership)', () => {
  it('403 si otro instructor intenta editar el curso', async () => {
    const owner = await createUser('INSTRUCTOR');
    const other = await createUser('INSTRUCTOR');
    const course = await prisma.course.create({ data: { title: 'Curso', price: 10, instructorId: owner.user.id } });

    const res = await request(app).patch(`/api/v1/courses/${course.id}`).set(bearer(other.token)).send({ price: 1 });

    expect(res.status).toBe(403);
    expect((await prisma.course.findUniqueOrThrow({ where: { id: course.id } })).price.toNumber()).toBe(10);
  });
});
