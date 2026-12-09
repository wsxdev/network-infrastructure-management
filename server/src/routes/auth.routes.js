import { Router } from 'express';
import { asyncHandler } from '../middlewares/async-handler.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { createIpRateLimiter } from '../middlewares/rate-limit.middleware.js';
import { loginSchema } from '../validators/auth.validator.js';
import { loginController } from '../controllers/auth.controller.js';

const authRouter = Router();

export const loginRateLimiter = createIpRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,
  code: 'RATE_LIMIT_EXCEEDED',
  message: 'Demasiadas solicitudes. Intenta nuevamente en 1 minuto.'
});

authRouter.post(
  '/login',
  loginRateLimiter,
  validateRequest(loginSchema),
  asyncHandler(loginController)
);

export default authRouter;
