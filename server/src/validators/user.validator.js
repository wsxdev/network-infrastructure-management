import { z } from 'zod';
import { AUTH_ROLES } from '../models/user.model.js';

const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;

/**
 * Esquema Zod para validar el registro de nuevos usuarios (RF-01.02).
 */
export const createUserSchema = z
  .object({
    name: z
      .string({ required_error: 'Ingresa el nombre completo del funcionario.' })
      .trim()
      .min(2, 'Ingresa el nombre completo del funcionario.')
      .max(100, 'Ingresa el nombre completo del funcionario.')
      .regex(NAME_REGEX, 'Ingresa el nombre completo del funcionario.'),
    email: z
      .string({ required_error: 'Ingresa un correo electrónico válido.' })
      .trim()
      .toLowerCase()
      .min(5, 'Ingresa un correo electrónico válido.')
      .max(254, 'Ingresa un correo electrónico válido.')
      .email('Ingresa un correo electrónico válido.'),
    role: z
      .enum(AUTH_ROLES, {
        errorMap: () => ({ message: 'Debes seleccionar un rol válido.' })
      })
      .default('OPERATOR')
  })
  .strict();
