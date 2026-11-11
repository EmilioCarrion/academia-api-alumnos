import { z } from 'zod';

// z.object() ya DESCARTA en silencio los campos no declarados.
// z.strictObject() los RECHAZA con 400: el cliente se entera de que
// { instructorId: 999 } no se va a aplicar (mass assignment visible).
export const createCourseSchema = z.strictObject({
  title: z.string().min(3).max(120),
  description: z.string().max(2000).optional(),
  price: z.number().positive(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  published: z.boolean().optional(),
  maxSeats: z.number().int().positive().optional(),
  categoryId: z.number().int().positive().optional(),
  // instructorId ya NO viene del body: es el usuario autenticado (req.user)
});

export const updateCourseSchema = createCourseSchema.partial();

export const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(50).default(10),
  categoryId: z.coerce.number().int().positive().optional(),
});

export const searchQuerySchema = z.object({ q: z.string().trim().min(2).max(50) });

export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

export type CreateCourseInput = z.infer<typeof createCourseSchema> & { instructorId: number };
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>;
