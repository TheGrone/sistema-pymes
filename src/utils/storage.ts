import type {
  Category,
  CustomerOrder,
  LegalClaim,
  PaymentMethod,
  Product,
  ProductReview,
  PymeTenant,
  SecurityAuditEvent,
  UserAccount,
} from '../types/erp';

const KEYS = {
  PYMES: 'erp_pymes_v8',
  CATEGORIES: 'erp_categories_v8',
  PRODUCTS: 'erp_products_v8',
  PAYMENTS: 'erp_payments_v8',
  REVIEWS: 'erp_reviews_v8',
  USERS: 'erp_users_v8',
  ORDERS: 'erp_orders_v8',
  CLAIMS: 'erp_claims_v8',
  FAVORITES: 'erp_fav_pymes_v8',
  AUDIT: 'erp_security_audit_v8',
  SESSION: 'erp_session_v8',
};

export function createSvgLogo(initials: string, businessName: string, bgHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" rx="68" fill="url(#grad)"/>
    <circle cx="235" cy="65" r="95" fill="rgba(255,255,255,0.1)"/>
    <circle cx="150" cy="124" r="64" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
    <text x="150" y="138" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="50" font-weight="900" letter-spacing="2">${initials}</text>
    <text x="150" y="242" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" opacity="0.92">${businessName.length > 18 ? businessName.slice(0, 16) + '...' : businessName}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createSvgPlaceholder(title: string, subtitle: string, bgHex: string, accentHex = '#ffffff'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="65%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#020617"/>
      </linearGradient>
      <radialGradient id="glow" cx="78%" cy="22%" r="55%">
        <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="560" fill="url(#bg)"/>
    <rect width="800" height="560" fill="url(#glow)"/>
    <circle cx="670" cy="110" r="165" fill="rgba(255,255,255,0.06)"/>
    <circle cx="110" cy="470" r="190" fill="rgba(255,255,255,0.05)"/>
    <rect x="64" y="64" width="672" height="432" rx="32" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
    <rect x="315" y="155" width="170" height="34" rx="17" fill="rgba(255,255,255,0.14)"/>
    <text x="400" y="177" dominant-baseline="middle" text-anchor="middle" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="2.5">${subtitle.toUpperCase()}</text>
    <text x="400" y="285" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="38" font-weight="900">${title}</text>
    <line x1="330" y1="345" x2="470" y2="345" stroke="${accentHex}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    <text x="400" y="392" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">Calidad Certificada · Garantía Legal 6 Meses</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_CREDENTIALS = [
  {
    label: 'Tostaduría Puerto Valpo',
    badge: 'Panel Empresa',
    email: 'contacto@puertovalpo.cl',
    password: 'Valpo#2026!Cafeteria',
    role: 'PYME_ADMIN' as const,
  },
  {
    label: 'Ferretería Costa Pacífico',
    badge: 'Panel Empresa',
    email: 'ventas@costapacifico.cl',
    password: 'Costa#2026!Pacifico',
    role: 'PYME_ADMIN' as const,
  },
  {
    label: 'Botánica & Hogar Sur',
    badge: 'Panel Empresa',
    email: 'hola@botanicasur.cl',
    password: 'Botanica#2026!Sur',
    role: 'PYME_ADMIN' as const,
  },
  {
    label: 'Francisca Lagos',
    badge: 'Cuenta Comprador',
    email: 'cliente@ejemplo.cl',
    password: 'Cliente#2026!Compras',
    role: 'CLIENT_USER' as const,
  },
  {
    label: 'Dirección Plataforma',
    badge: 'Super Admin',
    email: 'admin@plataforma.cl',
    password: 'Admin@2026!Global',
    role: 'SUPER_ADMIN' as const,
  },
];

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-admin',
    email: 'admin@plataforma.cl',
    name: 'Super Admin NexoPyME',
    role: 'SUPER_ADMIN',
    twoFactorEnabled: true,
    passwordSalt: '72fba58b6fb7ae4ddd7930fc7e1bae65',
    passwordHash: 'f86dadb70ceca31831bb058db824cd55b0301cd2de7d3cec19669a95f9003d0d',
    createdAt: '2026-09-01',
  },
  {
    id: 'user-pyme-1',
    email: 'contacto@puertovalpo.cl',
    name: 'Tostaduría Puerto Valpo',
    role: 'PYME_ADMIN',
    pymeId: 'pyme-1',
    rut: '77.412.890-5',
    twoFactorEnabled: true,
    passwordSalt: 'ae5b1ebb04e1f8a2483aabe10aca9d29',
    passwordHash: '58ceadf12fa7997275b1a2c7b39f25da29286aa8cc5e8bd5542ac0a6d5a6b41d',
    createdAt: '2026-09-12',
  },
  {
    id: 'user-pyme-2',
    email: 'ventas@costapacifico.cl',
    name: 'Ferretería Costa Pacífico',
    role: 'PYME_ADMIN',
    pymeId: 'pyme-2',
    rut: '76.998.120-9',
    twoFactorEnabled: true,
    passwordSalt: 'aba95fad3ba7e0b26d6f2d7fe2e8ba01',
    passwordHash: '6bc8bdf702853db41851fbd730fc3bbbdcf32498922f6d9f45aac555d22d007f',
    createdAt: '2026-10-03',
  },
  {
    id: 'user-pyme-3',
    email: 'hola@botanicasur.cl',
    name: 'Botánica & Hogar Sur',
    role: 'PYME_ADMIN',
    pymeId: 'pyme-3',
    rut: '77.845.310-K',
    twoFactorEnabled: true,
    passwordSalt: 'b6e161f7493a8e257486ce74c35b577c',
    passwordHash: 'da359160446fc17bc5b2689267a437a94010f5c6238616a881ff212b10580867',
    createdAt: '2026-10-28',
  },
  {
    id: 'user-client-1',
    email: 'cliente@ejemplo.cl',
    name: 'Francisca Lagos',
    role: 'CLIENT_USER',
    rut: '18.456.720-2',
    phone: '+56 9 8412 9901',
    passwordSalt: 'ec528c190dafee236d0eda04d0a3e77a',
    passwordHash: '4ae39ecee936913fa280df6d52b38d8b26d0a90f264c20f4a85966b092fc7555',
    acceptedTermsAt: '2026-11-01',
    createdAt: '2026-11-01',
  },
];

export const INITIAL_PYMES: PymeTenant[] = [
  {
    id: 'pyme-1',
    businessName: 'Tostaduría Puerto Valpo',
    razonSocial: 'Sociedad Gastronómica y Tostaduría Puerto Valpo SpA',
    rutEmpresa: '77.412.890-5',
    giroComercial: 'Elaboración de cacao, café, té y comercialización de accesorios de cafetería',
    ownerEmail: 'contacto@puertovalpo.cl',
    rubro: 'Cafetería de Especialidad y Tostaduría Artesanal',
    city: 'Valparaíso',
    accentColor: '#b45309',
    secondaryColor: '#f59e0b',
    defaultBgColor: '#fffbeb',
    heroStyle: 'gradient',
    cardStyle: 'rounded',
    slogan: 'Café de especialidad tostado cada semana frente al puerto',
    promoBannerText: '☕ Envío gratis en Gran Valparaíso por compras sobre $25.000 en café fresco',
    active: true,
    createdAt: '2026-09-12',
    logoUrl: createSvgLogo('TPV', 'Puerto Valpo', '#b45309'),
    address: 'Paseo Yugoslavo 145, Cerro Alegre, Valparaíso',
    branchManagerName: 'Matías Silva Cornejo',
    branchManagerRole: 'Representante de Sede y Maestro Tostador',
    branchManagerPhone: '+56 9 7845 1290',
    branchManagerEmail: 'matias.silva@puertovalpo.cl',
    branchHours: 'Lunes a Domingo: 08:30 a 20:00 hrs',
    mapQuery: 'Paseo Yugoslavo 145, Valparaíso, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Retiro gratis en 30 min en Cerro Alegre · Despacho 24h en Gran Valparaíso',
  },
  {
    id: 'pyme-2',
    businessName: 'Ferretería Costa Pacífico',
    razonSocial: 'Comercializadora Ferretera Costa Pacífico Limitada',
    rutEmpresa: '76.998.120-9',
    giroComercial: 'Venta al por mayor y menor de artículos de ferretería y maquinaria industrial',
    ownerEmail: 'ventas@costapacifico.cl',
    rubro: 'Herramientas Profesionales y Seguridad Industrial',
    city: 'Viña del Mar',
    accentColor: '#0369a1',
    secondaryColor: '#06b6d4',
    defaultBgColor: '#f0f9ff',
    heroStyle: 'editorial',
    cardStyle: 'sharp',
    slogan: 'Potencia industrial y facturación inmediata para tu obra',
    promoBannerText: '🔧 Convenio empresas: Factura Electrónica DTE 33 inmediata en mesón y web',
    active: true,
    createdAt: '2026-10-03',
    logoUrl: createSvgLogo('FCP', 'Costa Pacífico', '#0369a1'),
    address: 'Av. Libertad 1240, Viña del Mar',
    branchManagerName: 'Lorena Santander Vidal',
    branchManagerRole: 'Jefa de Sucursal y Facturación Empresas',
    branchManagerPhone: '+56 9 6523 8911',
    branchManagerEmail: 'lorena.santander@costapacifico.cl',
    branchHours: 'Lunes a Viernes: 08:00 a 18:30 hrs | Sábado: 09:00 a 14:00 hrs',
    mapQuery: 'Av. Libertad 1240, Viña del Mar, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Retiro inmediato en mesón empresas · Despacho a obra en V Región',
  },
  {
    id: 'pyme-3',
    businessName: 'Botánica & Hogar Sur',
    razonSocial: 'Vivero y Diseño Botánica Sur SpA',
    rutEmpresa: '77.845.310-K',
    giroComercial: 'Comercio minorista de plantas ornamentales, macetería artesanal e insumos de jardín',
    ownerEmail: 'hola@botanicasur.cl',
    rubro: 'Vivero Urbano, Paisajismo y Decoración',
    city: 'Concón',
    accentColor: '#047857',
    secondaryColor: '#10b981',
    defaultBgColor: '#ecfdf5',
    heroStyle: 'glass',
    cardStyle: 'bordered',
    slogan: 'Vida verde cultivada de forma sustentable para tus espacios',
    promoBannerText: '🌿 Todas nuestras plantas incluyen guía botánica y sustrato orgánico activo',
    active: true,
    createdAt: '2026-10-28',
    logoUrl: createSvgLogo('BHS', 'Botánica Sur', '#047857'),
    address: 'Av. Borgoño 21500, Concón',
    branchManagerName: 'Sofía Echeverría Donoso',
    branchManagerRole: 'Paisajista Senior y Encargada de Sede',
    branchManagerPhone: '+56 9 9124 5533',
    branchManagerEmail: 'sofia.echeverria@botanicasur.cl',
    branchHours: 'Martes a Domingo: 10:00 a 19:00 hrs',
    mapQuery: 'Av. Borgoño 21500, Concón, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Embalaje fitosanitario protegido · Retiro en vivero Concón sin costo',
  },
  {
    id: 'pyme-4',
    businessName: 'Chocolatería & Pastelería Reñaca',
    razonSocial: 'Dulcería Artesanal Reñaca SpA',
    rutEmpresa: '77.621.430-2',
    giroComercial: 'Elaboración de cacao, bombones belgas y pastelería fina artesanal',
    ownerEmail: 'pedidos@chocolateriarenaca.cl',
    rubro: 'Chocolatería Belga y Pastelería de Autor',
    city: 'Reñaca',
    accentColor: '#be123c',
    secondaryColor: '#f43f5e',
    defaultBgColor: '#fff1f2',
    heroStyle: 'gradient',
    cardStyle: 'rounded',
    slogan: 'Cacao belga 70% trabajado a mano frente al mar',
    promoBannerText: '🍫 Empaque de regalo y tarjeta dedicada sin costo en cada pedido',
    active: true,
    createdAt: '2026-11-02',
    logoUrl: createSvgLogo('CPR', 'Choco Reñaca', '#be123c'),
    address: 'Av. Edmundo Eluchans 1850, Reñaca',
    branchManagerName: 'Valentina Arancibia Soto',
    branchManagerRole: 'Maestra Chocolatera y Encargada de Tienda',
    branchManagerPhone: '+56 9 8231 4490',
    branchManagerEmail: 'valentina@chocolateriarenaca.cl',
    branchHours: 'Martes a Domingo: 10:30 a 20:30 hrs',
    mapQuery: 'Av. Edmundo Eluchans 1850, Reñaca, Viña del Mar, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Despacho refrigerado express · Retiro en boutique Reñaca en 20 min',
  },
  {
    id: 'pyme-5',
    businessName: 'Estudio & Audio Austral',
    razonSocial: 'Importadora Tecnológica Audio Austral Limitada',
    rutEmpresa: '76.512.340-2',
    giroComercial: 'Comercialización de equipos de sonido profesional, micrófonos e instrumentos',
    ownerEmail: 'contacto@audioaustral.cl',
    rubro: 'Audio Profesional, Podcasting y Música',
    city: 'Santiago',
    accentColor: '#6d28d9',
    secondaryColor: '#ec4899',
    defaultBgColor: '#f5f3ff',
    heroStyle: 'minimal',
    cardStyle: 'sharp',
    slogan: 'Sonido de estudio profesional para creadores exigentes',
    promoBannerText: '🎙️ Garantía oficial de 12 meses y asesoría de ingeniería acústica incluida',
    active: true,
    createdAt: '2026-11-08',
    logoUrl: createSvgLogo('EAA', 'Audio Austral', '#6d28d9'),
    address: 'Av. Providencia 2124, Providencia, Santiago',
    branchManagerName: 'Sebastián Fuenzalida Ríos',
    branchManagerRole: 'Ingeniero en Sonido y Jefe de Showroom',
    branchManagerPhone: '+56 9 7411 9082',
    branchManagerEmail: 'sebastian@audioaustral.cl',
    branchHours: 'Lunes a Sábado: 10:00 a 19:30 hrs',
    mapQuery: 'Av. Providencia 2124, Providencia, Santiago, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Envío asegurado a todo Chile · Prueba en Showroom Providencia',
    approvalStatus: 'APPROVED',
  },
  {
    id: 'pyme-pending-1',
    businessName: 'Masa Madre Cerro Concepción',
    razonSocial: 'Panificadora Artesanal Concepción SpA',
    rutEmpresa: '77.543.210-1',
    legalRepRut: '15.234.560-7',
    siiFolderCode: 'SII-CT-2026-884120',
    giroComercial: 'Elaboración de productos de panadería, masa madre y pastelería artesanal',
    ownerEmail: 'contacto@masamadreconcepcion.cl',
    rubro: 'Panadería de Masa Madre y Bollería Francesa',
    city: 'Valparaíso',
    accentColor: '#d97706',
    active: false,
    approvalStatus: 'PENDING_REVIEW',
    createdAt: '2026-12-02',
    logoUrl: createSvgLogo('MMC', 'Masa Madre', '#d97706'),
    address: 'Calle Templeman 620, Cerro Concepción, Valparaíso',
    branchManagerName: 'Tomás Henríquez Loyola',
    branchManagerRole: 'Representante Legal y Maestro Panadero',
    branchManagerPhone: '+56 9 9341 2208',
    branchManagerEmail: 'tomas@masamadreconcepcion.cl',
    branchHours: 'Martes a Domingo: 08:00 a 19:30 hrs',
    mapQuery: 'Templeman 620, Valparaíso, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Horneado diario · Retiro directo en Cerro Concepción',
  },
  {
    id: 'pyme-pending-2',
    businessName: 'Cosmética Botánica Patagonia',
    razonSocial: 'Laboratorio Natural Patagonia Austral SpA',
    rutEmpresa: '77.910.230-0',
    legalRepRut: '17.321.650-5',
    siiFolderCode: 'SII-CT-2026-910455',
    giroComercial: 'Fabricación y venta de cosmética natural con registro ISP vigente',
    ownerEmail: 'admision@botanicapatagonia.cl',
    rubro: 'Dermocosmética Natural y Aceites Esenciales',
    city: 'Puerto Varas',
    accentColor: '#0d9488',
    active: false,
    approvalStatus: 'PENDING_REVIEW',
    createdAt: '2026-12-03',
    logoUrl: createSvgLogo('CBP', 'Patagonia Bio', '#0d9488'),
    address: 'Calle San Pedro 412, Puerto Varas',
    branchManagerName: 'Isidora Monsalve Vargas',
    branchManagerRole: 'Química Farmacéutica y Fundadora',
    branchManagerPhone: '+56 9 6789 3310',
    branchManagerEmail: 'isidora@botanicapatagonia.cl',
    branchHours: 'Lunes a Sábado: 10:00 a 19:00 hrs',
    mapQuery: 'San Pedro 412, Puerto Varas, Chile',
    allowsRetracto: true,
    dispatchInfo: 'Despacho sustentable a todo Chile · Registro ISP al día',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', pymeId: 'pyme-1', name: 'Café de Especialidad', color: '#b45309' },
  { id: 'cat-2', pymeId: 'pyme-1', name: 'Equipamiento Barista', color: '#4338ca' },
  { id: 'cat-6', pymeId: 'pyme-1', name: 'Packs Degustación', color: '#9333ea' },
  { id: 'cat-3', pymeId: 'pyme-2', name: 'Herramientas Eléctricas', color: '#0369a1' },
  { id: 'cat-4', pymeId: 'pyme-2', name: 'Seguridad Industrial', color: '#dc2626' },
  { id: 'cat-5', pymeId: 'pyme-3', name: 'Plantas de Interior', color: '#047857' },
  { id: 'cat-7', pymeId: 'pyme-3', name: 'Macetería & Sustratos', color: '#d97706' },
  { id: 'cat-8', pymeId: 'pyme-4', name: 'Bombones & Trufas', color: '#be123c' },
  { id: 'cat-9', pymeId: 'pyme-5', name: 'Micrófonos & Interfaces', color: '#6d28d9' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    pymeId: 'pyme-1',
    categoryId: 'cat-1',
    sku: 'CAF-101',
    name: 'Blend Cerro Alegre 500g',
    description:
      'Tueste medio artesanal recién tostado con notas a chocolate bitter 70%, avellana europea y caramelo. Trazabilidad de origen Colombia & Perú.',
    price: 13990,
    compareAtPrice: 16990,
    stock: 24,
    minStock: 6,
    imageUrl: createSvgPlaceholder('Blend Cerro Alegre 500g', 'Tueste Fresco · 86 Pts SCA', '#92400e', '#fbbf24'),
    featured: true,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-2',
    pymeId: 'pyme-1',
    categoryId: 'cat-2',
    sku: 'BAR-204',
    name: 'Set Dripper V60 Cerámica + 40 Filtros',
    description:
      'Método de filtrado manual en cerámica de alta retención térmica para 2 a 4 tazas. Incluye cuchara dosificadora y filtros blanqueados con oxígeno.',
    price: 22500,
    compareAtPrice: 26900,
    stock: 5,
    minStock: 5,
    imageUrl: createSvgPlaceholder('Set V60 Cerámica Blanca', 'Extracción Barista Pro', '#3730a3', '#818cf8'),
    featured: true,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-6',
    pymeId: 'pyme-1',
    categoryId: 'cat-6',
    sku: 'PCK-309',
    name: 'Box Trilogía Orígenes 3x250g',
    description:
      'Caja regalo con 3 cafés de especialidad en grano o molido a elección: Etiopía Lavado, Huila Colombia y Cajamarca Orgánico.',
    price: 27990,
    compareAtPrice: 33990,
    stock: 14,
    minStock: 4,
    imageUrl: createSvgPlaceholder('Box Trilogía 3x250g', 'Pack Regalo · Envío Gratis Local', '#581c87', '#e879f9'),
    featured: true,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-3',
    pymeId: 'pyme-2',
    categoryId: 'cat-3',
    sku: 'HER-880',
    name: 'Taladro Percutor Brushless 20V + 2 Baterías',
    description:
      'Motor sin carbones de 65Nm de torque. Incluye 2 baterías Ion-Litio 4.0Ah, cargador rápido inteligente, maletín rígido y set de 15 brocas.',
    price: 74990,
    compareAtPrice: 89990,
    stock: 11,
    minStock: 3,
    imageUrl: createSvgPlaceholder('Taladro Percutor 20V', 'Industrial Brushless · 65Nm', '#075985', '#38bdf8'),
    featured: true,
    active: true,
    warrantyMonths: 12,
  },
  {
    id: 'prod-4',
    pymeId: 'pyme-2',
    categoryId: 'cat-4',
    sku: 'SEG-312',
    name: 'Guantes Anticorte Nivel 5 Certificados ISP',
    description:
      'Fibra HPPE con palma de nitrilo microespumado antideslizante. Cumple norma EN388 para manipulación metalmecánica y montaje.',
    price: 6490,
    compareAtPrice: 7990,
    stock: 18,
    minStock: 8,
    imageUrl: createSvgPlaceholder('Guantes Anticorte N5', 'Norma EN388 · Registro ISP', '#991b1b', '#f87171'),
    featured: false,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-7',
    pymeId: 'pyme-2',
    categoryId: 'cat-3',
    sku: 'HER-915',
    name: 'Esmeril Angular 4.5" 900W Uso Pesado',
    description:
      'Arranque suave electrónico, guarda de ajuste rápido sin herramientas y empuñadura antivibración. Apto para corte y desbaste continuo.',
    price: 46990,
    compareAtPrice: 54990,
    stock: 4,
    minStock: 4,
    imageUrl: createSvgPlaceholder('Esmeril Angular 900W', 'Alto Rendimiento · 11.000 RPM', '#1e3a8a', '#60a5fa'),
    featured: true,
    active: true,
    warrantyMonths: 12,
  },
  {
    id: 'prod-5',
    pymeId: 'pyme-3',
    categoryId: 'cat-5',
    sku: 'PLT-410',
    name: 'Monstera Deliciosa XL + Macetero Greda',
    description:
      'Ejemplar vigoroso de 65 cm de altura con hojas fenestradas. Plantada en sustrato aireado con perlita y macetero artesanal impermeabilizado.',
    price: 18900,
    compareAtPrice: 23500,
    stock: 9,
    minStock: 3,
    imageUrl: createSvgPlaceholder('Monstera Deliciosa XL', 'Cultivo Sustentable · 65 cm', '#065f46', '#34d399'),
    featured: true,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-8',
    pymeId: 'pyme-3',
    categoryId: 'cat-7',
    sku: 'SUB-112',
    name: 'Kit Sustrato Orgánico + Fertilizante Flora 10L',
    description:
      'Mezcla premium de turba rubia, fibra de coco, humus de lombriz y perlita expandida para trasplantes vigorosos de interior.',
    price: 11990,
    compareAtPrice: 14500,
    stock: 22,
    minStock: 5,
    imageUrl: createSvgPlaceholder('Kit Sustrato Premium 10L', '100% Orgánico · Humus Activo', '#92400e', '#fbbf24'),
    featured: false,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-9',
    pymeId: 'pyme-4',
    categoryId: 'cat-8',
    sku: 'CHO-210',
    name: 'Caja Selección 24 Bombones Belgas 70%',
    description:
      'Surtido artesanal relleno con praliné de avellana chilena, frambuesa liofilizada y ganache de maracuyá. Sin sucedáneos.',
    price: 19990,
    compareAtPrice: 24990,
    stock: 16,
    minStock: 4,
    imageUrl: createSvgPlaceholder('Caja 24 Bombones Belgas', 'Cacao 70% · Edición Regalo', '#881337', '#fda4af'),
    featured: true,
    active: true,
    warrantyMonths: 6,
  },
  {
    id: 'prod-10',
    pymeId: 'pyme-5',
    categoryId: 'cat-9',
    sku: 'AUD-501',
    name: 'Micrófono Condensador USB-C / XLR Studio',
    description:
      'Cápsula cardioide de 24-bit/96kHz ideal para streaming, locución y grabación musical. Incluye brazo articulado y filtro antipop.',
    price: 64990,
    compareAtPrice: 79990,
    stock: 10,
    minStock: 3,
    imageUrl: createSvgPlaceholder('Micrófono Studio XLR/USB', '24-Bit / 96kHz · Brazo Pro', '#4c1d95', '#c4b5fd'),
    featured: true,
    active: true,
    warrantyMonths: 12,
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    pymeId: 'pyme-1',
    author: 'Camila Rojas',
    rating: 5,
    comment: '¡El aroma es insuperable! Llegó con boleta electrónica inmediata y fecha de tueste de hace 3 días. La crema en espresso queda perfecta.',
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
    rating: 5,
    comment: 'Muy rico café y atención 10/10. Retiré en Cerro Alegre a los 20 minutos de comprar.',
    createdAt: '2026-10-29',
  },
  {
    id: 'rev-4',
    productId: 'prod-2',
    pymeId: 'pyme-1',
    author: 'Felipe Tapia',
    rating: 5,
    comment: 'La cerámica retiene el calor mucho mejor que las de acrílico. El café sale limpio y brillante.',
    createdAt: '2026-11-08',
  },
  {
    id: 'rev-5',
    productId: 'prod-3',
    pymeId: 'pyme-2',
    author: 'Héctor Bravo',
    rating: 5,
    comment: 'Potente y robusto. Pedimos con Factura Electrónica para la constructora y llegó todo en regla el mismo día.',
    createdAt: '2026-11-02',
  },
  {
    id: 'rev-6',
    productId: 'prod-3',
    pymeId: 'pyme-2',
    author: 'Gonzalo Vergara',
    rating: 5,
    comment: 'Muy buen taladro para taller. Las dos baterías de 4Ah rinden toda la jornada.',
    createdAt: '2026-10-25',
  },
  {
    id: 'rev-7',
    productId: 'prod-4',
    pymeId: 'pyme-2',
    author: 'Marcos Gallardo',
    rating: 5,
    comment: 'Compramos 10 pares para bodega. Cuentan con certificación al día y protegen excelente.',
    createdAt: '2026-11-06',
  },
  {
    id: 'rev-8',
    productId: 'prod-5',
    pymeId: 'pyme-3',
    author: 'Valentina Soto',
    rating: 5,
    comment: 'Llegó en perfecto estado, hojas verdes brillantes y el macetero de greda le da un toque hermoso a mi living.',
    createdAt: '2026-11-09',
  },
  {
    id: 'rev-9',
    productId: 'prod-5',
    pymeId: 'pyme-3',
    author: 'Constanza Fernández',
    rating: 5,
    comment: 'Se nota la dedicación con que cuidan las plantas. Incluye guía de riego y garantía.',
    createdAt: '2026-11-01',
  },
];

export const INITIAL_PAYMENTS: PaymentMethod[] = [
  {
    id: 'pay-1',
    pymeId: 'pyme-1',
    name: 'Webpay Plus · Débito y Crédito (Hasta 3 cuotas sin interés)',
    type: 'TARJETA',
    instructions: 'Pago 100% encriptado vía Transbank Webpay Plus. Emisión automática de Boleta o Factura SII.',
    enabled: true,
  },
  {
    id: 'pay-2',
    pymeId: 'pyme-1',
    name: 'Transferencia Bancaria Directa',
    type: 'TRANSFERENCIA',
    instructions: 'Banco Estado · Cta Corriente 239004128 · RUT 77.412.890-5 · Sociedad Gastronómica Puerto Valpo SpA.',
    enabled: true,
  },
  {
    id: 'pay-3',
    pymeId: 'pyme-2',
    name: 'Transferencia Empresa (Factura Electrónica DTE 33)',
    type: 'TRANSFERENCIA',
    instructions: 'Banco de Chile · Cta. Corriente 00-987-65432-01 · RUT 76.998.120-9 · Emisión inmediata de Factura SII.',
    enabled: true,
  },
  {
    id: 'pay-4',
    pymeId: 'pyme-2',
    name: 'Webpay / Redcompra o Pago en Mesón Sucursal',
    type: 'TARJETA',
    instructions: 'Paga con débito/crédito en línea o directamente en caja al retirar en Av. Libertad 1240.',
    enabled: true,
  },
  {
    id: 'pay-5',
    pymeId: 'pyme-3',
    name: 'Mercado Pago / Tarjetas & Link Seguro',
    type: 'LINK_PAGO',
    instructions: 'Pago protegido con respaldo comprador y emisión automática de boleta tributaria electrónica.',
    enabled: true,
  },
  {
    id: 'pay-6',
    pymeId: 'pyme-4',
    name: 'Webpay Plus · Débito y Crédito',
    type: 'TARJETA',
    instructions: 'Pago seguro en línea con emisión automática de Boleta o Factura Electrónica SII.',
    enabled: true,
  },
  {
    id: 'pay-7',
    pymeId: 'pyme-5',
    name: 'Webpay Plus / Transferencia Empresa',
    type: 'TARJETA',
    instructions: 'Hasta 6 cuotas sin interés o Factura Electrónica directa a empresas.',
    enabled: true,
  },
];

export const INITIAL_ORDERS: CustomerOrder[] = [
  {
    id: 'ord-1001',
    folioSii: 'DTE-39-482910',
    taxDocumentType: 'BOLETA',
    pymeId: 'pyme-1',
    pymeName: 'Tostaduría Puerto Valpo',
    pymeRut: '77.412.890-5',
    customerEmail: 'cliente@ejemplo.cl',
    customerName: 'Francisca Lagos',
    customerPhone: '+56 9 8412 9901',
    items: [
      {
        productId: 'prod-1',
        productName: 'Blend Cerro Alegre 500g',
        price: 13990,
        quantity: 2,
      },
    ],
    netAmount: 23513,
    ivaAmount: 4467,
    totalAmount: 27980,
    paymentMethodName: 'Webpay Plus · Débito y Crédito',
    acceptedTerms: true,
    status: 'ENTREGADO',
    createdAt: '2026-11-12',
  },
];

export const INITIAL_CLAIMS: LegalClaim[] = [];

export const INITIAL_AUDIT_LOGS: SecurityAuditEvent[] = [
  {
    id: 'aud-1',
    timestamp: '2026-12-03 09:14:22',
    severity: 'INFO',
    eventType: 'KYB_SUBMITTED',
    actorEmail: 'admision@botanicapatagonia.cl',
    deviceInfo: 'macOS (es-CL)',
    description:
      'Solicitud de ingreso comercial recibida: Laboratorio Natural Patagonia Austral SpA (RUT 77.910.230-0 · Carpeta SII-CT-2026-910455).',
  },
  {
    id: 'aud-2',
    timestamp: '2026-12-02 18:40:10',
    severity: 'INFO',
    eventType: 'KYB_SUBMITTED',
    actorEmail: 'contacto@masamadreconcepcion.cl',
    deviceInfo: 'Windows PC (es-CL)',
    description:
      'Solicitud de ingreso comercial recibida: Panificadora Artesanal Concepción SpA (RUT 77.543.210-1 · Carpeta SII-CT-2026-884120).',
  },
  {
    id: 'aud-3',
    timestamp: '2026-12-02 15:08:45',
    severity: 'WARN',
    eventType: 'LOGIN_FAILED',
    actorEmail: 'desconocido@externo.org',
    deviceInfo: 'Navegador Web (en-US)',
    description:
      'Intento de acceso fallido bloqueado preventivamente por motor PBKDF2 / Rate-Limit.',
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
