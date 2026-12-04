export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Desglosa un monto bruto en CLP (con IVA 19% incluido según Ley 19.496)
 * en Monto Neto e Impuesto al Valor Agregado (19%).
 */
export function calculateChileanTax(grossAmount: number): {
  net: number;
  iva: number;
  total: number;
} {
  const total = Math.round(grossAmount);
  const net = Math.round(total / 1.19);
  const iva = total - net;
  return { net, iva, total };
}

export function getDiscountPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/**
 * Determina si un color HEX es oscuro según luminancia relativa (WCAG)
 * para adaptar textos sobre fondos personalizados en modo por defecto.
 */
export function isHexColorDark(hex?: string): boolean {
  if (!hex) return false;
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

/**
 * Formatea un RUT chileno en tiempo real (ej: 77.412.890-5)
 */
export function formatChileanRut(raw: string): string {
  const clean = raw.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length <= 1) return clean;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedBody}-${dv}`;
}

/**
 * Valida matemáticamente un RUT chileno mediante algoritmo oficial Módulo 11
 */
export function isValidChileanRut(rut: string): boolean {
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length < 8 || clean.length > 9) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  if (!/^\d+$/.test(body)) return false;

  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const expectedDv = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return dv === expectedDv;
}

export function generateSiiFolio(docType: 'BOLETA' | 'FACTURA'): string {
  const code = docType === 'FACTURA' ? 'DTE-33' : 'DTE-39';
  const folio = Math.floor(100400 + Math.random() * 899500);
  return `${code}-${folio}`;
}

export function generateSku(prefix = 'PRD'): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 3) || 'PRD';
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${cleanPrefix}-${random}`;
}

/**
 * Genera un slug limpio y legible para URLs amigables con SEO (ej: "tostaduria-puerto-valpo")
 */
export function slugifyText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Optimiza y convierte fotografías subidas a formato moderno WebP (con fallback JPEG)
 * reduciendo el peso hasta en un 70% para mejorar LCP y Core Web Vitals.
 */
export function compressImageFile(file: File, maxWidth = 640, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen'));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webpData = canvas.toDataURL('image/webp', quality);
        if (webpData.startsWith('data:image/webp')) {
          resolve(webpData);
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.onerror = () => reject(new Error('Archivo de imagen inválido'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Error leyendo archivo'));
    reader.readAsDataURL(file);
  });
}
