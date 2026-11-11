import { Router } from 'express';
import { enrollmentsController } from '../controllers/enrollments.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';

export const usersRouter = Router();

usersRouter.get('/:id/enrollments', requireAuth, enrollmentsController.listForUser);
