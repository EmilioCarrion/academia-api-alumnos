import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { loginRateLimiter, registerRateLimiter } from '../middlewares/rate-limit.js';
import { validateBody } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';

export const authRouter = Router();

authRouter.post('/register', registerRateLimiter, validateBody(registerSchema), authController.register);
authRouter.post('/login', loginRateLimiter, validateBody(loginSchema), authController.login);
