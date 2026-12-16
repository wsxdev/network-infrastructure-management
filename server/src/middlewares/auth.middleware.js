import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';

/**
 * Middleware de autenticación obligatoria mediante Bearer JWT (Access Token).
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Token de sesión ausente o expirado'
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token de sesión ausente o expirado'
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = {
      id: decoded.sub,
      role: decoded.role
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token de sesión ausente o expirado'
    });
  }
}
