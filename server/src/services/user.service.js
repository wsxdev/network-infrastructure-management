import bcrypt from 'bcrypt';
import User from '../models/user.model.js';
import AuditLog from '../models/audit.model.js';
import { BCRYPT_ROUNDS } from './auth.service.js';
import { generateTemporaryPassword } from '../utils/crypto.util.js';

export const TEMP_PASSWORD_TTL_MS = 30 * 60 * 1000; // 30 minutos

function createServiceError(statusCode, message, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    active: Boolean(user.active),
    mustChangePassword: Boolean(user.mustChangePassword),
    tempPasswordExpiresAt: user.tempPasswordExpiresAt || null,
    createdAt: user.createdAt
  };
}

/**
 * Lista los usuarios registrados para la consola de administración.
 */
export async function listUsers(deps = { UserModel: User }) {
  const { UserModel } = deps;
  const users = await UserModel.find({}).sort({ createdAt: -1 });
  return users.map(serializeUser);
}

/**
 * Registra un nuevo usuario con clave temporal criptográfica (30 min),
 * detección de colisión 409 e inserción inmutable en audit_logs.
 */
export async function createUser(
  { name, email, role },
  { actorId, ipAddress = null, userAgent = null, now = new Date() } = {},
  deps = { UserModel: User, AuditLogModel: AuditLog }
) {
  const { UserModel, AuditLogModel } = deps;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();

  const existing = await UserModel.findOne({ email: normalizedEmail });
  if (existing) {
    throw createServiceError(
      409,
      'Este correo electrónico ya se encuentra registrado en el sistema.',
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const temporaryPassword = generateTemporaryPassword(8);
  const passwordHash = await bcrypt.hash(temporaryPassword, BCRYPT_ROUNDS);
  const tempPasswordExpiresAt = new Date(now.getTime() + TEMP_PASSWORD_TTL_MS);

  const createdUser = await UserModel.create({
    name: normalizedName,
    email: normalizedEmail,
    passwordHash,
    role,
    active: true,
    mustChangePassword: true,
    tempPasswordExpiresAt,
    failedAttempts: 0,
    lockedUntil: null,
    createdBy: actorId
  });

  await AuditLogModel.create({
    userId: actorId,
    operation: 'USER_CREATE',
    targetCollection: 'users',
    targetId: createdUser._id,
    details: {
      email: normalizedEmail,
      role,
      name: normalizedName
    },
    ipAddress,
    userAgent,
    timestamp: now
  });

  return serializeUser(createdUser);
}
