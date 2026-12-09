import { z } from 'zod';

/**
 * Esquema Zod para validar el inicio de sesión (RF-01.01).
 */
export const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Ingresa un correo electrónico válido.' })
      .trim()
      .toLowerCase()
      .min(5, 'Ingresa un correo electrónico válido.')
      .max(254, 'Ingresa un correo electrónico válido.')
      .email('Ingresa un correo electrónico válido.'),
    password: z
      .string({ required_error: 'Ingresa tu contraseña.' })
      .min(1, 'Ingresa tu contraseña.')
      .max(72, 'Ingresa tu contraseña.')
  })
  .strict();
