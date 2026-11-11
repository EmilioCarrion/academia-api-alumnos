import type { Request, Response } from 'express';
import { currentUserId } from '../middlewares/require-auth.js';
import { idParamSchema, listCoursesQuerySchema, searchQuerySchema } from '../schemas/course.schema.js';
import { coursesService, type Actor } from '../services/courses.service.js';

const actorOf = (req: Request): Actor => ({ id: currentUserId(req), role: req.user!.role });

// Express 5: si un handler async lanza, el error llega solo al errorHandler.
export const coursesController = {
  list: async (req: Request, res: Response) => {
    const query = listCoursesQuerySchema.parse(req.query);
    res.status(200).json(await coursesService.listCourses(query));
  },

  search: async (req: Request, res: Response) => {
    const { q } = searchQuerySchema.parse(req.query);
    res.status(200).json(await coursesService.searchCourses(q));
  },

  get: async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    res.status(200).json(await coursesService.getCourse(id));
  },

  create: async (req: Request, res: Response) => {
    // El instructor es quien hace la petición, nunca lo que diga el body
    const course = await coursesService.createCourse({ ...req.body, instructorId: currentUserId(req) });
    res.status(201).json(course);
  },

  update: async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    res.status(200).json(await coursesService.updateCourse(id, actorOf(req), req.body));
  },

  remove: async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    await coursesService.deleteCourse(id, actorOf(req));
    res.status(204).end();
  },
};
