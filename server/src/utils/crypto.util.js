import crypto from 'crypto';

const ALPHANUMERIC_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

/**
 * Genera una contraseña temporal criptográficamente segura usando crypto.randomBytes
 * sin sesgo de módulo (rejection sampling).
 *
 * @param {number} [length=8] - Longitud de la contraseña temporal
 * @returns {string}
 */
export function generateTemporaryPassword(length = 8) {
  const charsetLength = ALPHANUMERIC_CHARSET.length;
  const maxValidByte = 256 - (256 % charsetLength);
  let result = '';

  while (result.length < length) {
    const buffer = crypto.randomBytes(length * 2);
    for (let i = 0; i < buffer.length && result.length < length; i++) {
      const byte = buffer[i];
      if (byte < maxValidByte) {
        result += ALPHANUMERIC_CHARSET[byte % charsetLength];
      }
    }
  }

  return result;
}
