import { prisma } from '../db.js';
import type { CreateCourseInput, UpdateCourseInput } from '../schemas/course.schema.js';

// En LIKE, % y _ son comodines: sin escaparlos, q="%" devolvería todo.
// (No es inyección SQL —el valor va parametrizado—, pero sí un filtro que no filtra.)
const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => '\\' + c);

export const coursesRepository = {
  findMany: (params: { skip: number; take: number; categoryId?: number }) =>
    prisma.course.findMany({
      where: { categoryId: params.categoryId, published: true },
      skip: params.skip,
      take: params.take,
      orderBy: { id: 'asc' }, // sin orden explícito, la paginación no es determinista
      include: {
        category: true,
        // ✅ Solo lo necesario del instructor. Con `instructor: true` saldrían
        // su email y el HASH de su contraseña (excessive data exposure, API3).
        instructor: { select: { id: true, name: true } },
      },
    }),

  // SQL crudo con $queryRaw (template tag): los ${} se envían como parámetros,
  // nunca se concatenan. $queryRawUnsafe con un string construido = inyección SQL.
  search: (q: string) =>
    prisma.$queryRaw<{ id: number; title: string }[]>`
      SELECT id, title FROM "Course"
      WHERE published = true AND title ILIKE ${'%' + escapeLike(q) + '%'}
      ORDER BY id
      LIMIT 20`,

  findById: (id: number) => prisma.course.findUnique({ where: { id } }),

  create: (data: CreateCourseInput) => prisma.course.create({ data }),

  update: (id: number, data: UpdateCourseInput) => prisma.course.update({ where: { id }, data }),

  delete: (id: number) => prisma.course.delete({ where: { id } }),
};
