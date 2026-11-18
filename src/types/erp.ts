export type SystemRole = 'SUPER_ADMIN' | 'PYME_ADMIN' | 'CLIENT_USER' | 'PUBLIC_STORE';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'PYME_ADMIN' | 'CLIENT_USER';
  pymeId?: string; // Asignado exclusivamente si role === 'PYME_ADMIN'
  passwordHash: string;
  passwordSalt: string;
  phone?: string;
  createdAt: string;
}

export interface PymeTenant {
  id: string;
  businessName: string;
  ownerEmail: string;
  rubro: string;
  city: string;
  accentColor: string;
  active: boolean;
  createdAt: string;
  // Identidad visual y sede
  logoUrl?: string;
  address: string;
  branchManagerName: string;
  branchManagerRole?: string;
  branchManagerPhone: string;
  branchManagerEmail: string;
  branchHours: string;
  mapQuery?: string;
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
  price: number;
  stock: number;
  minStock: number;
  imageUrl: string;
  featured: boolean;
  active: boolean;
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
  pymeId: string;
  pymeName: string;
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
  totalAmount: number;
  paymentMethodName: string;
  paymentInstructions?: string;
  status: 'CONFIRMADO' | 'EN_PREPARACION' | 'ENTREGADO';
  createdAt: string;
}
