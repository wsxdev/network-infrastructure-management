import { authenticateUser, REFRESH_TOKEN_TTL_MS } from '../services/auth.service.js';
import { env } from '../config/environment.js';

export const REFRESH_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth/refresh',
  maxAge: REFRESH_TOKEN_TTL_MS
});

/**
 * Controlador de inicio de sesión: POST /api/auth/login
 */
export async function loginController(req, res) {
  const { email, password } = req.body;
  const ipAddress = req.ip || req.socket?.remoteAddress || null;
  const userAgent = req.get('user-agent') || null;

  const { accessToken, refreshToken, user } = await authenticateUser(
    { email, password },
    { ipAddress, userAgent },
    req.app?.locals?.authDeps
  );

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

  return res.status(200).json({
    success: true,
    data: {
      accessToken,
      user
    }
  });
}
