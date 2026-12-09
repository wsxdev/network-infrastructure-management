import { createUser, listUsers } from '../services/user.service.js';

/**
 * Controlador GET /api/users
 */
export async function listUsersController(req, res) {
  const users = await listUsers(req.app?.locals?.userDeps);
  return res.status(200).json({
    success: true,
    data: { users }
  });
}

/**
 * Controlador POST /api/users
 */
export async function createUserController(req, res) {
  const { name, email, role } = req.body;
  const ipAddress = req.ip || req.socket?.remoteAddress || null;
  const userAgent = req.get('user-agent') || null;

  const user = await createUser(
    { name, email, role },
    {
      actorId: req.user.id,
      ipAddress,
      userAgent,
      now: req.app?.locals?.nowProvider ? req.app.locals.nowProvider() : new Date()
    },
    req.app?.locals?.userDeps
  );

  return res.status(201).json({
    success: true,
    message: 'Usuario registrado exitosamente.',
    data: { user }
  });
}
