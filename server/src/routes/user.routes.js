import { Router } from 'express';
import { asyncHandler } from '../middlewares/async-handler.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { createUserSchema } from '../validators/user.validator.js';
import { createUserController, listUsersController } from '../controllers/user.controller.js';

const userRouter = Router();

userRouter.get(
  '/',
  requireAuth,
  requireRole(['ADMINISTRATOR']),
  asyncHandler(listUsersController)
);

userRouter.post(
  '/',
  requireAuth,
  requireRole(['ADMINISTRATOR']),
  validateRequest(createUserSchema),
  asyncHandler(createUserController)
);

export default userRouter;
