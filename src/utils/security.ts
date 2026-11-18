export const PASSWORD_MIN_LENGTH = 8;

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
      salt: saltBytes as unknown as BufferSource,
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

export interface PasswordStrengthResult {
  score: number; // 0 a 4
  label: 'Muy Débil' | 'Débil' | 'Aceptable' | 'Segura';
  color: string;
  hasMinLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const trimmed = password.trim();
  const hasMinLength = trimmed.length >= PASSWORD_MIN_LENGTH;
  const hasUpper = /[A-Z]/.test(trimmed);
  const hasLower = /[a-z]/.test(trimmed);
  const hasNumber = /[0-9]/.test(trimmed);
  const hasSpecial = /[^A-Za-z0-9]/.test(trimmed);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasUpper && hasLower) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecial) score += 1;

  const labels: PasswordStrengthResult['label'][] = ['Muy Débil', 'Débil', 'Aceptable', 'Segura'];
  const colors = ['bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  return {
    score,
    label: labels[Math.min(score, 3)],
    color: colors[Math.min(score, 3)],
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
  };
}

export function isPasswordStrong(password: string): boolean {
  const evalResult = evaluatePasswordStrength(password);
  return evalResult.score >= 3 && evalResult.hasMinLength;
}

export function generateSecurePassword(length = 16): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+';
  const values = new Uint32Array(length);
  globalThis.crypto.getRandomValues(values);

  return Array.from(values, (value) => chars[value % chars.length]).join('');
}

// Control de intentos fallidos (Rate Limiting para evitar ataques de fuerza bruta)
const RATE_LIMIT_PREFIX = 'erp_rate_limit_';
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 60;

interface RateLimitData {
  attempts: number;
  lockedUntil: number | null;
}

export function checkRateLimit(identifier: string): { allowed: boolean; remainingSeconds: number } {
  try {
    const raw = localStorage.getItem(`${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`);
    if (!raw) return { allowed: true, remainingSeconds: 0 };

    const data = JSON.parse(raw) as RateLimitData;
    const now = Date.now();

    if (data.lockedUntil && now < data.lockedUntil) {
      const remaining = Math.ceil((data.lockedUntil - now) / 1000);
      return { allowed: false, remainingSeconds: remaining };
    }

    if (data.lockedUntil && now >= data.lockedUntil) {
      // Bloqueo expirado
      localStorage.removeItem(`${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`);
      return { allowed: true, remainingSeconds: 0 };
    }

    return { allowed: true, remainingSeconds: 0 };
  } catch {
    return { allowed: true, remainingSeconds: 0 };
  }
}

export function recordFailedAttempt(identifier: string): { locked: boolean; remainingAttempts: number; lockoutSeconds: number } {
  try {
    const key = `${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`;
    const raw = localStorage.getItem(key);
    const data: RateLimitData = raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: null };

    data.attempts += 1;

    if (data.attempts >= MAX_ATTEMPTS) {
      data.lockedUntil = Date.now() + (LOCKOUT_SECONDS * 1000);
      localStorage.setItem(key, JSON.stringify(data));
      return { locked: true, remainingAttempts: 0, lockoutSeconds: LOCKOUT_SECONDS };
    }

    localStorage.setItem(key, JSON.stringify(data));
    return { locked: false, remainingAttempts: MAX_ATTEMPTS - data.attempts, lockoutSeconds: 0 };
  } catch {
    return { locked: false, remainingAttempts: 1, lockoutSeconds: 0 };
  }
}

export function clearRateLimit(identifier: string): void {
  try {
    localStorage.removeItem(`${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`);
  } catch {
    // Ignore error
  }
}
