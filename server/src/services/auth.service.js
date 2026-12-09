import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import Session from '../models/session.model.js';
import { env } from '../config/environment.js';

export const BCRYPT_ROUNDS = 12;
export const MAX_FAILED_ATTEMPTS = 3;
export const LOCK_DURATION_MS = 3 * 60 * 1000; // 3 minutos
export const REFRESH_TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 horas

// Hash ficticio precalculado (12 rondas) para nivelar tiempos ante usuarios inexistentes o inactivos
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('NetMonitor_Timing_Dummy_2026!', BCRYPT_ROUNDS);

const INVALID_CREDENTIALS_MSG = 'El correo o la contraseña son incorrectos.';

function createAuthError(statusCode, message, code, extra = {}) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  Object.assign(err, extra);
  return err;
}

export function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Autentica un usuario con mitigación de timing attacks, bloqueo atómico tras 3 fallos
 * y emisión de Access Token (JWT 15 min) + Refresh Token (UUIDv4 8 h).
 */
export async function authenticateUser(
  { email, password },
  { ipAddress = null, userAgent = null } = {},
  deps = { UserModel: User, SessionModel: Session }
) {
  const { UserModel, SessionModel } = deps;
  const user = await UserModel.findOne({ email }).select('+passwordHash');

  if (!user || !user.active) {
    // Ejecutar bcrypt.compare igualmente para mitigar enumeración por tiempo
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw createAuthError(401, INVALID_CREDENTIALS_MSG, 'INVALID_CREDENTIALS');
  }

  const now = new Date();
  if (user.lockedUntil && user.lockedUntil > now) {
    const remainingMinutes = Math.max(1, Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60000));
    throw createAuthError(403, 'Cuenta bloqueada temporalmente por seguridad.', 'ACCOUNT_LOCKED', {
      remainingMinutes
    });
  }

  // Si el bloqueo previo ya expiró, reiniciar contadores antes de evaluar
  if (user.lockedUntil && user.lockedUntil <= now) {
    await UserModel.updateOne(
      { _id: user._id },
      { $set: { failedAttempts: 0, lockedUntil: null } }
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: user._id },
      { $inc: { failedAttempts: 1 } },
      { new: true }
    );

    if (updatedUser && updatedUser.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      await UserModel.updateOne(
        { _id: user._id },
        { $set: { lockedUntil: new Date(Date.now() + LOCK_DURATION_MS) } }
      );
    }

    throw createAuthError(401, INVALID_CREDENTIALS_MSG, 'INVALID_CREDENTIALS');
  }

  // Login exitoso: limpiar contadores y registrar último acceso
  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: now
      }
    }
  );

  const userId = user._id.toString();
  const accessToken = jwt.sign(
    {
      sub: userId,
      role: user.role
    },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN || '15m'
    }
  );

  const refreshToken = crypto.randomUUID();
  await SessionModel.create({
    userId: user._id,
    refreshTokenHash: hashRefreshToken(refreshToken),
    ipAddress,
    userAgent,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword)
    }
  };
}
