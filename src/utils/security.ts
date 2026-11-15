export const PASSWORD_MIN_LENGTH = 10;

const RANDOM_BYTES = 16;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  if (!hex || hex.length % 2 !== 0) {
    return new Uint8Array();
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < hex.length; index += 2) {
    bytes[index / 2] = Number.parseInt(hex.slice(index, index + 2), 16);
  }
  return bytes;
}

export async function hashPassword(password: string, saltHex?: string): Promise<{ salt: string; hash: string }> {
  const saltBytes = saltHex ? fromHex(saltHex) : globalThis.crypto.getRandomValues(new Uint8Array(RANDOM_BYTES));

  if (saltBytes.length === 0) {
    throw new Error('No se pudo generar la sal de la contraseña.');
  }

  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 120000,
      hash: 'SHA-256',
    },
    key,
    256
  );

  return {
    salt: toHex(saltBytes),
    hash: toHex(new Uint8Array(bits)),
  };
}

export async function verifyPassword(password: string, saltHex: string, hashHex: string): Promise<boolean> {
  const result = await hashPassword(password, saltHex);
  return result.hash === hashHex;
}

export function isPasswordStrong(password: string): boolean {
  const trimmed = password.trim();
  if (trimmed.length < PASSWORD_MIN_LENGTH) return false;
  if (!/[a-z]/.test(trimmed)) return false;
  if (!/[A-Z]/.test(trimmed)) return false;
  if (!/[0-9]/.test(trimmed)) return false;
  if (!/[^A-Za-z0-9]/.test(trimmed)) return false;
  return true;
}

export function generateSecurePassword(length = 16): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+[]{};:,.?';
  const values = new Uint32Array(length);
  globalThis.crypto.getRandomValues(values);

  return Array.from(values, (value) => chars[value % chars.length]).join('');
}
