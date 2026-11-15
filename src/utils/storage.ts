import type { Category, PaymentMethod, Product, ProductReview, PymeTenant } from '../types/erp';

const KEYS = {
  PYMES: 'erp_pymes_v2',
  CATEGORIES: 'erp_categories_v2',
  PRODUCTS: 'erp_products_v2',
  PAYMENTS: 'erp_payments_v2',
  REVIEWS: 'erp_reviews_v2',
  SESSION: 'erp_session_v2',
};

export function createSvgLogo(initials: string, businessName: string, bgHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" rx="60" fill="url(#grad)"/>
    <circle cx="150" cy="120" r="65" fill="rgba(255,255,255,0.15)"/>
    <text x="150" y="135" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="900" letter-spacing="2">${initials}</text>
    <text x="150" y="240" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" opacity="0.9">${businessName.length > 18 ? businessName.slice(0, 16) + '...' : businessName}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createSvgPlaceholder(title: string, bgHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="${bgHex}"/>
    <circle cx="510" cy="90" r="110" fill="rgba(255,255,255,0.12)"/>
    <circle cx="90" cy="340" r="130" fill="rgba(255,255,255,0.08)"/>
    <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="28" font-weight="700">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_PYMES: PymeTenant[] = [
  {
    id: 'pyme-1',
    businessName: 'Tostaduría Puerto Valpo',
    ownerEmail: 'contacto@puertovalpo.cl',
    rubro: 'Cafetería y Tostaduría de Especialidad',
    city: 'Valparaíso',
    accentColor: '#b45309',
    active: true,
    createdAt: '2026-09-12',
    logoUrl: createSvgLogo('TPV', 'Puerto Valpo', '#b45309'),
    address: 'Paseo Yugoslavo 145, Cerro Alegre, Valparaíso',
    branchManagerName: 'Matías Silva Cornejo',
    branchManagerRole: 'Jefe de Sede y Tostador Principal',
    branchManagerPhone: '+56 9 7845 1290',
    branchManagerEmail: 'matias.silva@puertovalpo.cl',
    branchHours: 'Lunes a Domingo: 08:30 a 20:00 hrs',
    mapQuery: 'Paseo Yugoslavo 145, Valparaíso, Chile',
  },
  {
    id: 'pyme-2',
    businessName: 'Ferretería Costa Pacífico',
    ownerEmail: 'ventas@costapacifico.cl',
    rubro: 'Herramientas y Construcción Industrial',
    city: 'Viña del Mar',
    accentColor: '#0369a1',
    active: true,
    createdAt: '2026-10-03',
    logoUrl: createSvgLogo('FCP', 'Costa Pacífico', '#0369a1'),
    address: 'Av. Libertad 1240, Viña del Mar',
    branchManagerName: 'Lorena Santander Vidal',
    branchManagerRole: 'Encargada de Sucursal y Despachos',
    branchManagerPhone: '+56 9 6523 8911',
    branchManagerEmail: 'lorena.santander@costapacifico.cl',
    branchHours: 'Lunes a Viernes: 08:00 a 18:30 hrs | Sábado: 09:00 a 14:00 hrs',
    mapQuery: 'Av. Libertad 1240, Viña del Mar, Chile',
  },
  {
    id: 'pyme-3',
    businessName: 'Botánica & Hogar Sur',
    ownerEmail: 'hola@botanicasur.cl',
    rubro: 'Vivero, Plantas y Decoración',
    city: 'Concón',
    accentColor: '#047857',
    active: true,
    createdAt: '2026-10-28',
    logoUrl: createSvgLogo('BHS', 'Botánica Sur', '#047857'),
    address: 'Av. Borgoño 21500, Concón',
    branchManagerName: 'Sofía Echeverría Donoso',
    branchManagerRole: 'Paisajista y Encargada de Sede',
    branchManagerPhone: '+56 9 9124 5533',
    branchManagerEmail: 'sofia.echeverria@botanicasur.cl',
    branchHours: 'Martes a Domingo: 10:00 a 19:00 hrs',
    mapQuery: 'Av. Borgoño 21500, Concón, Chile',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', pymeId: 'pyme-1', name: 'Café en Grano', color: '#b45309' },
  { id: 'cat-2', pymeId: 'pyme-1', name: 'Accesorios Barista', color: '#4338ca' },
  { id: 'cat-3', pymeId: 'pyme-2', name: 'Herramientas Eléctricas', color: '#0369a1' },
  { id: 'cat-4', pymeId: 'pyme-2', name: 'Seguridad Industrial', color: '#dc2626' },
  { id: 'cat-5', pymeId: 'pyme-3', name: 'Plantas de Interior', color: '#047857' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    pymeId: 'pyme-1',
    categoryId: 'cat-1',
    sku: 'CAF-101',
    name: 'Blend Cerro Alegre 500g',
    description: 'Tueste medio artesanal con notas a chocolate amargo, nuez tostada y caramelo. Ideal para espresso, moka o prensa francesa.',
    price: 13990,
    stock: 24,
    minStock: 6,
    imageUrl: createSvgPlaceholder('Blend Cerro Alegre 500g', '#92400e'),
    featured: true,
    active: true,
  },
  {
    id: 'prod-2',
    pymeId: 'pyme-1',
    categoryId: 'cat-2',
    sku: 'BAR-204',
    name: 'Cafetera V60 Cerámica + Filtros',
    description: 'Set de filtrado manual en cerámica térmica para 2 a 4 tazas. Incluye soporte de goteo y paquete de 40 filtros de papel virgen.',
    price: 22500,
    stock: 8,
    minStock: 5,
    imageUrl: createSvgPlaceholder('Set V60 Cerámica', '#3730a3'),
    featured: false,
    active: true,
  },
  {
    id: 'prod-3',
    pymeId: 'pyme-2',
    categoryId: 'cat-3',
    sku: 'HER-880',
    name: 'Taladro Percutor Inalámbrico 20V',
    description: 'Motor brushless de alto torque. Incluye 2 baterías de litio 4Ah, cargador rápido, maletín rígido y set de 15 brocas multimaterial.',
    price: 74990,
    stock: 11,
    minStock: 3,
    imageUrl: createSvgPlaceholder('Taladro Percutor 20V', '#075985'),
    featured: true,
    active: true,
  },
  {
    id: 'prod-4',
    pymeId: 'pyme-2',
    categoryId: 'cat-4',
    sku: 'SEG-312',
    name: 'Guantes Anticorte Nivel 5 Pro',
    description: 'Tejido HPPE con recubrimiento de nitrilo microespumado. Excelente resistencia a cortes sin perder destreza táctil.',
    price: 6490,
    stock: 18,
    minStock: 8,
    imageUrl: createSvgPlaceholder('Guantes Anticorte N5', '#b91c1c'),
    featured: false,
    active: true,
  },
  {
    id: 'prod-5',
    pymeId: 'pyme-3',
    categoryId: 'cat-5',
    sku: 'PLT-410',
    name: 'Monstera Deliciosa + Macetero Greda',
    description: 'Planta de interior de 65 cm de altura con follaje saludable y perforado. Viene con sustrato drenante y macetero artesanal curado.',
    price: 18900,
    stock: 9,
    minStock: 3,
    imageUrl: createSvgPlaceholder('Monstera Deliciosa', '#065f46'),
    featured: true,
    active: true,
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    pymeId: 'pyme-1',
    author: 'Camila Rojas',
    rating: 5,
    comment: '¡El aroma es insuperable! Llegó con fecha de tostado de hace 3 días, la crema en máquina espresso queda increíble.',
    createdAt: '2026-11-10',
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    pymeId: 'pyme-1',
    author: 'Ignacio Morales',
    rating: 5,
    comment: 'Excelente café de especialidad. Las notas a chocolate y avellana son clarísimas. Ya es mi compra mensual obligada.',
    createdAt: '2026-11-04',
  },
  {
    id: 'rev-3',
    productId: 'prod-1',
    pymeId: 'pyme-1',
    author: 'Daniela Paredes',
    rating: 4,
    comment: 'Muy rico café. El despacho en Valparaíso fue el mismo día de la compra.',
    createdAt: '2026-10-29',
  },
  {
    id: 'rev-4',
    productId: 'prod-2',
    pymeId: 'pyme-1',
    author: 'Felipe Tapia',
    rating: 5,
    comment: 'La cerámica retiene el calor mucho mejor que las de acrílico. El café sale con mucha claridad de sabores.',
    createdAt: '2026-11-08',
  },
  {
    id: 'rev-5',
    productId: 'prod-3',
    pymeId: 'pyme-2',
    author: 'Héctor Bravo',
    rating: 5,
    comment: 'Potente y robusto. Perforé muros de concreto sólido de 15 cm sin ningún problema. Las dos baterías rinden todo el día.',
    createdAt: '2026-11-02',
  },
  {
    id: 'rev-6',
    productId: 'prod-3',
    pymeId: 'pyme-2',
    author: 'Gonzalo Vergara',
    rating: 4,
    comment: 'Muy buen taladro para taller. El maletín es espacioso y los accesorios son de calidad.',
    createdAt: '2026-10-25',
  },
  {
    id: 'rev-7',
    productId: 'prod-4',
    pymeId: 'pyme-2',
    author: 'Marcos Gallardo',
    rating: 5,
    comment: 'Compramos 10 pares para el equipo de bodega. Protegen excelente y son muy cómodos para manipular piezas metálicas.',
    createdAt: '2026-11-06',
  },
  {
    id: 'rev-8',
    productId: 'prod-5',
    pymeId: 'pyme-3',
    author: 'Valentina Soto',
    rating: 5,
    comment: 'Llegó en perfecto estado, hojas verdes brillantes y el macetero de greda le da un toque rústico hermoso a mi departamento.',
    createdAt: '2026-11-09',
  },
  {
    id: 'rev-9',
    productId: 'prod-5',
    pymeId: 'pyme-3',
    author: 'Constanza Fernández',
    rating: 5,
    comment: 'Se nota la dedicación y el amor con que cuidan las plantas. Vino con una guía de riego que me ha servido un montón.',
    createdAt: '2026-11-01',
  },
];

export const INITIAL_PAYMENTS: PaymentMethod[] = [
  {
    id: 'pay-1',
    pymeId: 'pyme-1',
    name: 'Transferencia Bancaria Directa',
    type: 'TRANSFERENCIA',
    instructions: 'Banco Estado · Cuenta Vista 12345678 · RUT 77.412.890-2 · Enviar comprobante a contacto@puertovalpo.cl.',
    enabled: true,
  },
  {
    id: 'pay-2',
    pymeId: 'pyme-1',
    name: 'Webpay Plus (Débito / Crédito)',
    type: 'TARJETA',
    instructions: 'Pago seguro en línea con tarjetas bancarias chilenas sin recargo adicional.',
    enabled: true,
  },
  {
    id: 'pay-3',
    pymeId: 'pyme-2',
    name: 'Transferencia Empresa / Factura Electrónica',
    type: 'TRANSFERENCIA',
    instructions: 'Banco de Chile · Cta. Corriente 00-987-65432-01 · RUT 76.998.120-K · Se emite factura inmediata.',
    enabled: true,
  },
  {
    id: 'pay-4',
    pymeId: 'pyme-2',
    name: 'Efectivo o Tarjeta en Retiro en Sede',
    type: 'EFECTIVO',
    instructions: 'Paga directamente en caja de nuestra sucursal al retirar tus herramientas en Av. Libertad 1240.',
    enabled: true,
  },
  {
    id: 'pay-5',
    pymeId: 'pyme-3',
    name: 'Mercado Pago / Link de Pago',
    type: 'LINK_PAGO',
    instructions: 'Te enviamos link de pago automático a tu WhatsApp o correo al confirmar el pedido.',
    enabled: true,
  },
];

export function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveState<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Error guardando en localStorage:', err);
  }
}

export function clearAllStorage(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

export { KEYS };
