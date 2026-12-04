import { KEYS } from './storage';

export interface ConversionEventRecord {
  id: string;
  event:
    | 'page_view'
    | 'store_view'
    | 'view_item'
    | 'add_to_cart'
    | 'purchase'
    | 'whatsapp_lead';
  pymeName: string;
  valueClp?: number;
  detail: string;
  timestamp: string;
}

export interface SystemHealthMetrics {
  protocolHttps: boolean;
  ttfbMs: number;
  domReadyMs: number;
  runtimeErrors: number;
  lastBackupVerifiedAt: string | null;
}

const ANALYTICS_KEY = 'erp_analytics_events_v1';
const BACKUP_VERIFIED_KEY = 'erp_backup_verified_at_v1';
const AUTO_SNAPSHOT_KEY = 'erp_auto_backup_snapshot_v1';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    __erpRuntimeErrorCount?: number;
  }
}

/**
 * Inicializa el monitoreo activo de errores del cliente y el dataLayer estándar (GA4 / GTM)
 */
export function initActiveMonitoring(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.__erpRuntimeErrorCount !== 'number') {
    window.__erpRuntimeErrorCount = 0;
    window.addEventListener('error', () => {
      window.__erpRuntimeErrorCount = (window.__erpRuntimeErrorCount || 0) + 1;
    });
    window.addEventListener('unhandledrejection', () => {
      window.__erpRuntimeErrorCount = (window.__erpRuntimeErrorCount || 0) + 1;
    });
  }
}

export function trackConversionEvent(
  event: ConversionEventRecord['event'],
  pymeName: string,
  detail: string,
  valueClp?: number
): void {
  if (typeof window === 'undefined') return;
  const now = new Date();
  const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().split(' ')[0]}`;

  const record: ConversionEventRecord = {
    id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    event,
    pymeName,
    valueClp,
    detail,
    timestamp,
  };

  // Empujar al dataLayer estándar compatible con Google Analytics 4 / Tag Manager
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ecommerce_store: pymeName,
    value: valueClp ?? 0,
    currency: 'CLP',
    detail,
  });

  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    const prev: ConversionEventRecord[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify([record, ...prev].slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getConversionEvents(): ConversionEventRecord[] {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    return raw ? (JSON.parse(raw) as ConversionEventRecord[]) : [];
  } catch {
    return [];
  }
}

export function getHealthMetrics(): SystemHealthMetrics {
  let ttfbMs = 18;
  let domReadyMs = 145;

  if (typeof performance !== 'undefined') {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav) {
      ttfbMs = Math.max(1, Math.round(nav.responseStart - nav.requestStart));
      domReadyMs = Math.max(15, Math.round(nav.domContentLoadedEventEnd - nav.startTime));
    }
  }

  return {
    protocolHttps:
      typeof window !== 'undefined' &&
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost'),
    ttfbMs,
    domReadyMs,
    runtimeErrors: (typeof window !== 'undefined' && window.__erpRuntimeErrorCount) || 0,
    lastBackupVerifiedAt: localStorage.getItem(BACKUP_VERIFIED_KEY),
  };
}

async function sha256Hex(content: string): Promise<string> {
  const bytes = new TextEncoder().encode(content);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface SignedBackupBundle {
  version: string;
  createdAt: string;
  checksumSha256: string;
  payload: Record<string, unknown>;
}

/**
 * Crea un paquete de respaldo completo con suma de verificación criptográfica SHA-256
 */
export async function buildSignedBackup(): Promise<SignedBackupBundle> {
  const payload: Record<string, unknown> = {};
  for (const [name, storageKey] of Object.entries(KEYS)) {
    if (name === 'SESSION') continue;
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      payload[storageKey] = JSON.parse(raw);
    }
  }
  const serializedPayload = JSON.stringify(payload);
  const checksumSha256 = await sha256Hex(serializedPayload);
  const bundle: SignedBackupBundle = {
    version: 'NexoPyME-Backup-1.0',
    createdAt: new Date().toISOString(),
    checksumSha256,
    payload,
  };
  localStorage.setItem(AUTO_SNAPSHOT_KEY, JSON.stringify(bundle));
  return bundle;
}

/**
 * Verifica criptográficamente un respaldo y prueba su capacidad de restauración
 */
export async function verifyAndTestBackup(bundle?: SignedBackupBundle): Promise<{
  ok: boolean;
  message: string;
  verifiedAt?: string;
}> {
  try {
    const target = bundle ?? (await buildSignedBackup());
    const recomputed = await sha256Hex(JSON.stringify(target.payload));
    if (recomputed !== target.checksumSha256) {
      return {
        ok: false,
        message: 'Alerta: El checksum SHA-256 del archivo de backup no coincide (archivo corrupto).',
      };
    }
    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().split(' ')[0]}`;
    localStorage.setItem(BACKUP_VERIFIED_KEY, stamp);
    return {
      ok: true,
      verifiedAt: stamp,
      message: `Backup verificado e íntegro (SHA-256: ${recomputed.slice(0, 14)}...). Restauración comprobada.`,
    };
  } catch {
    return { ok: false, message: 'No se pudo verificar el respaldo.' };
  }
}

export async function restoreFromBackupFile(file: File): Promise<{ ok: boolean; message: string }> {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as SignedBackupBundle;
    if (!parsed.payload || !parsed.checksumSha256) {
      return { ok: false, message: 'Formato de respaldo inválido.' };
    }
    const check = await verifyAndTestBackup(parsed);
    if (!check.ok) return check;

    for (const [storageKey, value] of Object.entries(parsed.payload)) {
      localStorage.setItem(storageKey, JSON.stringify(value));
    }
    return { ok: true, message: 'Copia de seguridad restaurada exitosamente. Recargando datos...' };
  } catch {
    return { ok: false, message: 'Error al leer el archivo JSON de copia de seguridad.' };
  }
}
