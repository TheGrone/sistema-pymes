export type SystemRole = 'SUPER_ADMIN' | 'PYME_ADMIN' | 'CLIENT_USER' | 'PUBLIC_STORE';

export type PymeApprovalStatus = 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'PYME_ADMIN' | 'CLIENT_USER';
  pymeId?: string; // Asignado exclusivamente si role === 'PYME_ADMIN'
  rut?: string;
  passwordHash: string;
  passwordSalt: string;
  phone?: string;
  twoFactorEnabled?: boolean;
  acceptedTermsAt?: string;
  createdAt: string;
}

export type PymeHeroStyle = 'gradient' | 'editorial' | 'glass' | 'minimal';
export type PymeCardStyle = 'rounded' | 'sharp' | 'bordered';

export interface PymeTenant {
  id: string;
  businessName: string;
  razonSocial: string;
  rutEmpresa: string;
  giroComercial: string;
  ownerEmail: string;
  rubro: string;
  city: string;
  // Identidad visual exclusiva y aislada por PyME
  accentColor: string;
  secondaryColor?: string;
  defaultBgColor?: string; // Color de fondo de página por defecto cuando no está en Modo Oscuro
  heroStyle?: PymeHeroStyle;
  cardStyle?: PymeCardStyle;
  slogan?: string;
  promoBannerText?: string;
  active: boolean;
  approvalStatus?: PymeApprovalStatus;
  legalRepRut?: string;
  siiFolderCode?: string;
  rejectionReason?: string;
  verifiedAt?: string;
  createdAt: string;
  // Identidad visual, sede y cumplimiento legal
  logoUrl?: string;
  address: string;
  branchManagerName: string;
  branchManagerRole?: string;
  branchManagerPhone: string;
  branchManagerEmail: string;
  branchHours: string;
  mapQuery?: string;
  allowsRetracto?: boolean; // Art. 3 bis Ley 19.496
  dispatchInfo?: string;
}

export interface Category {
  id: string;
  pymeId: string;
  name: string;
  color: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  pymeId: string;
  author: string;
  rating: number; // 1 a 5
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  pymeId: string;
  categoryId: string;
  sku: string;
  name: string;
  description: string;
  price: number; // Precio final con IVA (19%) incluido según Ley 19.496
  compareAtPrice?: number; // Precio de referencia anterior para mostrar descuento real
  stock: number;
  minStock: number;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  warrantyMonths?: number; // Mínimo legal 6 meses (Ley 21.398)
}

export interface PaymentMethod {
  id: string;
  pymeId: string;
  name: string;
  type: 'TRANSFERENCIA' | 'TARJETA' | 'EFECTIVO' | 'LINK_PAGO';
  instructions: string;
  enabled: boolean;
}

export interface CustomerOrder {
  id: string;
  folioSii: string;
  taxDocumentType: 'BOLETA' | 'FACTURA';
  buyerRut?: string;
  buyerRazonSocial?: string;
  buyerGiro?: string;
  pymeId: string;
  pymeName: string;
  pymeRut: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    imageUrl?: string;
  }[];
  netAmount: number;
  ivaAmount: number;
  totalAmount: number;
  paymentMethodName: string;
  paymentInstructions?: string;
  acceptedTerms: boolean;
  status: 'CONFIRMADO' | 'EN_PREPARACION' | 'ENTREGADO';
  createdAt: string;
}

export interface LegalClaim {
  id: string;
  ticketCode: string;
  pymeId: string;
  pymeName: string;
  type: 'RECLAMO' | 'GARANTIA_LEGAL' | 'RETRACTO' | 'CONSULTA';
  customerName: string;
  customerEmail: string;
  customerRut?: string;
  orderReference?: string;
  detail: string;
  createdAt: string;
  status: 'RECIBIDO' | 'EN_GESTION' | 'RESUELTO';
}

export interface SecurityAuditEvent {
  id: string;
  timestamp: string;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
  eventType:
    | 'LOGIN_2FA_SUCCESS'
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILED'
    | 'ACCOUNT_LOCKED'
    | 'SESSION_TAMPER_BLOCKED'
    | 'KYB_SUBMITTED'
    | 'KYB_APPROVED'
    | 'KYB_REJECTED';
  actorEmail: string;
  deviceInfo: string;
  description: string;
}
