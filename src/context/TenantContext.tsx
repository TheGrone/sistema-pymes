import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Category, PaymentMethod, Product, ProductReview, PymeTenant, SystemRole } from '../types/erp';
import {
  clearAllStorage,
  createSvgLogo,
  INITIAL_CATEGORIES,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_PYMES,
  INITIAL_REVIEWS,
  KEYS,
  loadState,
  saveState,
} from '../utils/storage';

interface TenantContextValue {
  role: SystemRole;
  setRole: (role: SystemRole) => void;
  authenticatedEmail: string | null;
  pymes: PymeTenant[];
  currentPyme: PymeTenant;
  selectPymeById: (id: string) => void;
  selectStorePyme: (id: string) => void;
  loginByEmail: (email: string) => { ok: boolean; message: string };
  logout: () => void;
  // Datos estrictamente aislados de la PyME activa
  pymeCategories: Category[];
  pymeProducts: Product[];
  pymePayments: PaymentMethod[];
  pymeReviews: ProductReview[];
  // Reseñas de clientes
  addReview: (productId: string, author: string, rating: number, comment: string) => void;
  // Acciones PyME
  updatePyme: (pymeId: string, updates: Partial<PymeTenant>) => void;
  addCategory: (name: string, color: string) => Category;
  saveProduct: (data: Omit<Product, 'id' | 'pymeId'>, existingId?: string) => void;
  deleteProduct: (productId: string) => void;
  adjustStock: (productId: string, delta: number) => void;
  savePaymentMethod: (data: Omit<PaymentMethod, 'id' | 'pymeId'>, existingId?: string) => void;
  togglePaymentEnabled: (paymentId: string) => void;
  // Acciones Super Admin
  createPyme: (data: Omit<PymeTenant, 'id' | 'createdAt' | 'active'>) => void;
  togglePymeActive: (pymeId: string) => void;
  // Checkout tienda pública
  processStoreCheckout: (items: { productId: string; quantity: number }[]) => void;
  resetDemo: () => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<SystemRole>(() => loadState(`${KEYS.SESSION}_role`, 'PUBLIC_STORE'));
  const [authenticatedEmail, setAuthenticatedEmail] = useState<string | null>(() =>
    loadState(`${KEYS.SESSION}_email`, null)
  );
  const [pymes, setPymes] = useState<PymeTenant[]>(() => loadState(KEYS.PYMES, INITIAL_PYMES));
  const [categories, setCategories] = useState<Category[]>(() =>
    loadState(KEYS.CATEGORIES, INITIAL_CATEGORIES)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadState(KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [payments, setPayments] = useState<PaymentMethod[]>(() =>
    loadState(KEYS.PAYMENTS, INITIAL_PAYMENTS)
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    loadState(KEYS.REVIEWS, INITIAL_REVIEWS)
  );
  const [currentPymeId, setCurrentPymeId] = useState<string>(() =>
    loadState(`${KEYS.SESSION}_pymeId`, 'pyme-1')
  );

  useEffect(() => saveState(KEYS.PYMES, pymes), [pymes]);
  useEffect(() => saveState(KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => saveState(KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveState(KEYS.PAYMENTS, payments), [payments]);
  useEffect(() => saveState(KEYS.REVIEWS, reviews), [reviews]);
  useEffect(() => saveState(`${KEYS.SESSION}_role`, role), [role]);
  useEffect(() => saveState(`${KEYS.SESSION}_email`, authenticatedEmail), [authenticatedEmail]);
  useEffect(() => saveState(`${KEYS.SESSION}_pymeId`, currentPymeId), [currentPymeId]);

  const currentPyme = useMemo(() => {
    return pymes.find((p) => p.id === currentPymeId) ?? pymes[0];
  }, [pymes, currentPymeId]);

  // Selectores estrictamente aislados al Tenant activo
  const pymeCategories = useMemo(
    () => categories.filter((c) => c.pymeId === currentPyme.id),
    [categories, currentPyme.id]
  );

  const pymeProducts = useMemo(
    () => products.filter((p) => p.pymeId === currentPyme.id),
    [products, currentPyme.id]
  );

  const pymePayments = useMemo(
    () => payments.filter((pm) => pm.pymeId === currentPyme.id),
    [payments, currentPyme.id]
  );

  const pymeReviews = useMemo(
    () => reviews.filter((r) => r.pymeId === currentPyme.id),
    [reviews, currentPyme.id]
  );

  const selectPymeById = (id: string) => {
    setCurrentPymeId(id);
  };

  const selectStorePyme = (id: string) => {
    setCurrentPymeId(id);
  };

  const loginByEmail = (email: string) => {
    const clean = email.trim().toLowerCase();
    if (clean === 'admin@plataforma.cl') {
      setRole('SUPER_ADMIN');
      setAuthenticatedEmail('admin@plataforma.cl');
      return { ok: true, message: 'Acceso concedido como Administrador Global NexoPyME' };
    }
    const found = pymes.find((p) => p.ownerEmail.toLowerCase() === clean);
    if (!found) {
      return { ok: false, message: 'No existe una PyME registrada con este correo electrónico.' };
    }
    if (!found.active) {
      return { ok: false, message: 'Esta cuenta PyME se encuentra temporalmente suspendida.' };
    }

    setCurrentPymeId(found.id);
    setRole('PYME_ADMIN');
    setAuthenticatedEmail(found.ownerEmail);
    return { ok: true, message: `Bienvenido a la administración de ${found.businessName}` };
  };

  const logout = () => {
    setRole('PUBLIC_STORE');
    setAuthenticatedEmail(null);
  };

  const updatePyme = (pymeId: string, updates: Partial<PymeTenant>) => {
    setPymes((prev) =>
      prev.map((p) => (p.id === pymeId ? { ...p, ...updates } : p))
    );
  };

  const createPyme = (data: Omit<PymeTenant, 'id' | 'createdAt' | 'active'>) => {
    const newId = `pyme-${Date.now().toString().slice(-4)}`;
    const initials = data.businessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

    const newPyme: PymeTenant = {
      ...data,
      id: newId,
      active: true,
      createdAt: new Date().toISOString().split('T')[0],
      logoUrl: data.logoUrl || createSvgLogo(initials, data.businessName, data.accentColor),
    };

    setPymes((prev) => [newPyme, ...prev]);

    // Categoría y método de pago base para arranque inmediato
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, pymeId: newId, name: 'General', color: data.accentColor },
    ]);
    setPayments((prev) => [
      ...prev,
      {
        id: `pay-${Date.now()}`,
        pymeId: newId,
        name: 'Transferencia Bancaria',
        type: 'TRANSFERENCIA',
        instructions: `Transferencia directa a ${data.businessName} (${data.ownerEmail})`,
        enabled: true,
      },
    ]);
  };

  const togglePymeActive = (pymeId: string) => {
    setPymes((prev) =>
      prev.map((p) => (p.id === pymeId ? { ...p, active: !p.active } : p))
    );
  };

  const addCategory = (name: string, color: string): Category => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      pymeId: currentPyme.id,
      name: name.trim(),
      color,
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const saveProduct = (data: Omit<Product, 'id' | 'pymeId'>, existingId?: string) => {
    if (existingId) {
      setProducts((prev) =>
        prev.map((prod) =>
          prod.id === existingId ? { ...data, id: existingId, pymeId: currentPyme.id } : prod
        )
      );
    } else {
      const newProd: Product = {
        ...data,
        id: `prod-${Date.now()}`,
        pymeId: currentPyme.id,
      };
      setProducts((prev) => [newProd, ...prev]);
    }
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setReviews((prev) => prev.filter((r) => r.productId !== productId));
  };

  const adjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  };

  const savePaymentMethod = (
    data: Omit<PaymentMethod, 'id' | 'pymeId'>,
    existingId?: string
  ) => {
    if (existingId) {
      setPayments((prev) =>
        prev.map((pm) =>
          pm.id === existingId ? { ...data, id: existingId, pymeId: currentPyme.id } : pm
        )
      );
    } else {
      setPayments((prev) => [
        ...prev,
        { ...data, id: `pay-${Date.now()}`, pymeId: currentPyme.id },
      ]);
    }
  };

  const togglePaymentEnabled = (paymentId: string) => {
    setPayments((prev) =>
      prev.map((pm) => (pm.id === paymentId ? { ...pm, enabled: !pm.enabled } : pm))
    );
  };

  const addReview = (productId: string, author: string, rating: number, comment: string) => {
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      pymeId: currentPyme.id,
      author: author.trim() || 'Cliente Verificado',
      rating: Math.min(5, Math.max(1, rating)),
      comment: comment.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const processStoreCheckout = (items: { productId: string; quantity: number }[]) => {
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = items.find((i) => i.productId === prod.id);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought.quantity) };
      })
    );
  };

  const resetDemo = () => {
    clearAllStorage();
    setPymes(INITIAL_PYMES);
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setPayments(INITIAL_PAYMENTS);
    setReviews(INITIAL_REVIEWS);
    setCurrentPymeId('pyme-1');
    setRole('PUBLIC_STORE');
    setAuthenticatedEmail(null);
  };

  return (
    <TenantContext.Provider
      value={{
        role,
        setRole,
        authenticatedEmail,
        pymes,
        currentPyme,
        selectPymeById,
        selectStorePyme,
        loginByEmail,
        logout,
        pymeCategories,
        pymeProducts,
        pymePayments,
        pymeReviews,
        addReview,
        updatePyme,
        createPyme,
        togglePymeActive,
        addCategory,
        saveProduct,
        deleteProduct,
        adjustStock,
        savePaymentMethod,
        togglePaymentEnabled,
        processStoreCheckout,
        resetDemo,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant debe usarse dentro de TenantProvider');
  return ctx;
}
