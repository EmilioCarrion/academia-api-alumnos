import type { Request, Response } from 'express';
import { prisma } from '../db.js';
import { currentUserId } from '../middlewares/require-auth.js';
import { idParamSchema } from '../schemas/course.schema.js';
import { enrollStudent } from '../services/enrollments.service.js';

export const enrollmentsController = {
  // POST /api/v1/courses/:id/enrollments — se inscribe el usuario autenticado
  create: async (req: Request, res: Response) => {
    const { id: courseId } = idParamSchema.parse(req.params);
    res.status(201).json(await enrollStudent(currentUserId(req), courseId));
  },

  // GET /api/v1/users/:id/enrollments
  // ⚠ Pendiente para la sesión 5: cualquier usuario autenticado ve las
  // inscripciones de cualquier otro cambiando el :id (BOLA).
  listForUser: async (req: Request, res: Response) => {
    const { id: userId } = idParamSchema.parse(req.params);
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true } } },
      orderBy: { enrolledAt: 'desc' },
    });
    res.status(200).json(enrollments);
  },
};
