export const PASSWORD_MIN_LENGTH = 8;

const RANDOM_BYTES = 16;
const OTP_TTL_MS = 120 * 1000; // 120 segundos de vigencia por código 2FA
const SESSION_SECRET_KEY_STORAGE = 'erp_hmac_device_secret_v1';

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

/**
 * Comparación en tiempo constante para mitigar ataques de temporización (Timing Attacks)
 */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Sanitiza entradas de usuario previniendo vectores XSS e inyección de etiquetas HTML/scripts
 */
export function sanitizeText(raw: string): string {
  return raw
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

export async function hashPassword(
  password: string,
  saltHex?: string
): Promise<{ salt: string; hash: string }> {
  const saltBytes = saltHex
    ? fromHex(saltHex)
    : globalThis.crypto.getRandomValues(new Uint8Array(RANDOM_BYTES));

  if (saltBytes.length === 0) {
    throw new Error('No se pudo generar la sal criptográfica.');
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

export async function verifyPassword(
  password: string,
  saltHex: string,
  hashHex: string
): Promise<boolean> {
  const result = await hashPassword(password, saltHex);
  return constantTimeEqual(result.hash, hashHex);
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

// ============================================================================
// SEGUNDO FACTOR DE AUTENTICACIÓN (2FA - OTP CRIPTOGRÁFICO DE 6 DÍGITOS)
// ============================================================================
export interface OtpChallenge {
  email: string;
  code: string;
  expiresAt: number;
}

export function generateOtpCode(): string {
  const randomBuffer = new Uint32Array(1);
  globalThis.crypto.getRandomValues(randomBuffer);
  const sixDigits = 100000 + (randomBuffer[0] % 900000);
  return String(sixDigits);
}

export function createOtpChallenge(email: string): OtpChallenge {
  return {
    email: email.trim().toLowerCase(),
    code: generateOtpCode(),
    expiresAt: Date.now() + OTP_TTL_MS,
  };
}

export function verifyOtpChallenge(
  challenge: OtpChallenge | null,
  inputCode: string
): { valid: boolean; reason?: string } {
  if (!challenge) {
    return { valid: false, reason: 'No hay un desafío 2FA activo. Inicia sesión nuevamente.' };
  }
  if (Date.now() > challenge.expiresAt) {
    return { valid: false, reason: 'El código de seguridad 2FA ha expirado. Solicita uno nuevo.' };
  }
  const cleanInput = inputCode.replace(/\D/g, '');
  if (!constantTimeEqual(cleanInput, challenge.code)) {
    return { valid: false, reason: 'El código de verificación de 6 dígitos es incorrecto.' };
  }
  return { valid: true };
}

// ============================================================================
// FIRMA DE INTEGRIDAD DE SESIÓN CON HMAC-SHA256 (ANTI-TAMPERING LOCALSTORAGE)
// ============================================================================
function getOrCreateDeviceSecret(): string {
  let secret = sessionStorage.getItem(SESSION_SECRET_KEY_STORAGE);
  if (!secret) {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(32));
    secret = toHex(bytes);
    sessionStorage.setItem(SESSION_SECRET_KEY_STORAGE, secret);
  }
  return secret;
}

export async function signSessionToken(userId: string, role: string, pymeId = ''): Promise<string> {
  const secret = getOrCreateDeviceSecret();
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const payload = `${userId}|${role}|${pymeId}`;
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toHex(new Uint8Array(sig));
}

export async function verifySessionToken(
  userId: string,
  role: string,
  pymeId = '',
  signatureHex: string
): Promise<boolean> {
  if (!signatureHex) return false;
  const expected = await signSessionToken(userId, role, pymeId);
  return constantTimeEqual(expected, signatureHex);
}

// ============================================================================
// VERIFICACIÓN ARITMÉTICA PROPIA Y HUELLA DE AUDITORÍA
// ============================================================================
export interface MathSecurityChallenge {
  question: string;
  answer: number;
}

export function createMathChallenge(): MathSecurityChallenge {
  const buf = new Uint32Array(2);
  globalThis.crypto.getRandomValues(buf);
  const a = 3 + (buf[0] % 12);
  const b = 2 + (buf[1] % 9);
  return {
    question: `¿Cuánto es ${a} + ${b}?`,
    answer: a + b,
  };
}

export function getDeviceFingerprintSummary(): string {
  if (typeof navigator === 'undefined') return 'Entorno Local';
  const lang = navigator.language || 'es-CL';
  const platform = navigator.userAgent.includes('Win')
    ? 'Windows PC'
    : navigator.userAgent.includes('Mac')
      ? 'macOS'
      : navigator.userAgent.includes('Android') || navigator.userAgent.includes('iPhone')
        ? 'Móvil'
        : 'Navegador Web';
  return `${platform} (${lang})`;
}

// ============================================================================
// CONTROL DE INTENTOS FALLIDOS (RATE LIMITING CONTRA FUERZA BRUTA)
// ============================================================================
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
      localStorage.removeItem(`${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`);
      return { allowed: true, remainingSeconds: 0 };
    }

    return { allowed: true, remainingSeconds: 0 };
  } catch {
    return { allowed: true, remainingSeconds: 0 };
  }
}

export function recordFailedAttempt(identifier: string): {
  locked: boolean;
  remainingAttempts: number;
  lockoutSeconds: number;
} {
  try {
    const key = `${RATE_LIMIT_PREFIX}${identifier.toLowerCase()}`;
    const raw = localStorage.getItem(key);
    const data: RateLimitData = raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: null };

    data.attempts += 1;

    if (data.attempts >= MAX_ATTEMPTS) {
      data.lockedUntil = Date.now() + LOCKOUT_SECONDS * 1000;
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
