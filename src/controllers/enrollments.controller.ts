import type { Request, Response } from 'express';
import { prisma } from '../db.js';
import { ForbiddenError } from '../errors/app-error.js';
import { currentUserId } from '../middlewares/require-auth.js';
import { idParamSchema } from '../schemas/course.schema.js';
import { enrollStudent } from '../services/enrollments.service.js';

export const enrollmentsController = {
  // POST /api/v1/courses/:id/enrollments — se inscribe el usuario autenticado
  create: async (req: Request, res: Response) => {
    const { id: courseId } = idParamSchema.parse(req.params);
    res.status(201).json(await enrollStudent(currentUserId(req), courseId));
  },

  // GET /api/v1/users/:id/enrollments — solo el propio usuario o un ADMIN (BOLA, API1)
  listForUser: async (req: Request, res: Response) => {
    const { id: userId } = idParamSchema.parse(req.params);
    // Ojo: sub viaja como string; comparamos números (currentUserId ya convierte)
    if (currentUserId(req) !== userId && req.user!.role !== 'ADMIN') {
      throw new ForbiddenError('You can only see your own enrollments');
    }
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true } } },
      orderBy: { enrolledAt: 'desc' },
    });
    res.status(200).json(enrollments);
  },
};
