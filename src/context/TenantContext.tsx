import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Category,
  CustomerOrder,
  PaymentMethod,
  Product,
  ProductReview,
  PymeTenant,
  SystemRole,
  UserAccount,
} from '../types/erp';
import {
  checkRateLimit,
  clearRateLimit,
  hashPassword,
  isPasswordStrong,
  recordFailedAttempt,
  verifyPassword,
} from '../utils/security';
import {
  clearAllStorage,
  createSvgLogo,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_PYMES,
  INITIAL_REVIEWS,
  INITIAL_USERS,
  KEYS,
  loadState,
  saveState,
} from '../utils/storage';

interface RegisterPymeInput {
  businessName: string;
  rubro: string;
  city: string;
  accentColor: string;
  logoUrl?: string;
  address: string;
  branchManagerName: string;
  branchManagerRole?: string;
  branchManagerPhone: string;
  branchManagerEmail: string;
  branchHours: string;
  mapQuery?: string;
  adminEmail: string;
  adminPassword: string;
  adminName?: string;
}

interface RegisterClientInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface TenantContextValue {
  role: SystemRole;
  setRole: (role: SystemRole) => void;
  currentUser: UserAccount | null;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  pymes: PymeTenant[];
  currentPyme: PymeTenant;
  selectPymeById: (id: string) => void;
  selectStorePyme: (id: string) => void;

  // Autenticación segura y registro
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string; remainingAttempts?: number; lockoutSeconds?: number }>;
  registerClient: (data: RegisterClientInput) => Promise<{ ok: boolean; message: string }>;
  registerPyme: (data: RegisterPymeInput) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;

  // Datos estrictamente aislados de la PyME activa
  pymeCategories: Category[];
  pymeProducts: Product[];
  pymePayments: PaymentMethod[];
  pymeReviews: ProductReview[];
  pymeOrders: CustomerOrder[];

  // Datos del cliente autenticado
  clientOrders: CustomerOrder[];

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
  createPyme: (data: Omit<PymeTenant, 'id' | 'createdAt' | 'active'>, initialPassword?: string) => Promise<void>;
  togglePymeActive: (pymeId: string) => void;

  // Checkout y gestión de pedidos
  processStoreCheckout: (
    items: { productId: string; quantity: number }[],
    paymentMethodName: string,
    customerData?: { name: string; email: string; phone?: string }
  ) => void;

  resetDemo: () => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('erp_theme_mode');
    if (saved === 'dark' || saved === 'light') return saved;
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [role, setRole] = useState<SystemRole>(() => loadState(`${KEYS.SESSION}_role`, 'PUBLIC_STORE'));
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    loadState(`${KEYS.SESSION}_user`, null)
  );
  const [users, setUsers] = useState<UserAccount[]>(() => loadState(KEYS.USERS, INITIAL_USERS));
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
  const [orders, setOrders] = useState<CustomerOrder[]>(() =>
    loadState(KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [currentPymeId, setCurrentPymeId] = useState<string>(() =>
    loadState(`${KEYS.SESSION}_pymeId`, 'pyme-1')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('erp_theme_mode', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => saveState(KEYS.USERS, users), [users]);
  useEffect(() => saveState(KEYS.PYMES, pymes), [pymes]);
  useEffect(() => saveState(KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => saveState(KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveState(KEYS.PAYMENTS, payments), [payments]);
  useEffect(() => saveState(KEYS.REVIEWS, reviews), [reviews]);
  useEffect(() => saveState(KEYS.ORDERS, orders), [orders]);
  useEffect(() => saveState(`${KEYS.SESSION}_role`, role), [role]);
  useEffect(() => saveState(`${KEYS.SESSION}_user`, currentUser), [currentUser]);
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

  const pymeOrders = useMemo(
    () => orders.filter((o) => o.pymeId === currentPyme.id),
    [orders, currentPyme.id]
  );

  // Pedidos del cliente conectado actualmente
  const clientOrders = useMemo(() => {
    if (!currentUser || currentUser.role !== 'CLIENT_USER') return [];
    return orders.filter((o) => o.customerEmail.toLowerCase() === currentUser.email.toLowerCase());
  }, [orders, currentUser]);

  const selectPymeById = (id: string) => {
    setCurrentPymeId(id);
  };

  const selectStorePyme = (id: string) => {
    setCurrentPymeId(id);
  };

  /**
   * Inicio de sesión seguro con PBKDF2 y protección contra fuerza bruta
   */
  const login = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; message: string; remainingAttempts?: number; lockoutSeconds?: number }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Verificar Rate Limit
    const rateCheck = checkRateLimit(cleanEmail);
    if (!rateCheck.allowed) {
      return {
        ok: false,
        message: `Cuenta bloqueada temporalmente por seguridad. Intenta nuevamente en ${rateCheck.remainingSeconds} segundos.`,
        lockoutSeconds: rateCheck.remainingSeconds,
      };
    }

    // 2. Buscar usuario
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      const attempt = recordFailedAttempt(cleanEmail);
      if (attempt.locked) {
        return {
          ok: false,
          message: `Demasiados intentos fallidos. Cuenta bloqueada por ${attempt.lockoutSeconds} segundos.`,
          lockoutSeconds: attempt.lockoutSeconds,
        };
      }
      return {
        ok: false,
        message: `Credenciales inválidas. Te quedan ${attempt.remainingAttempts} intento(s) antes del bloqueo de seguridad.`,
        remainingAttempts: attempt.remainingAttempts,
      };
    }

    // 3. Verificar Contraseña Hasheada con PBKDF2
    const isValid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!isValid) {
      const attempt = recordFailedAttempt(cleanEmail);
      if (attempt.locked) {
        return {
          ok: false,
          message: `Demasiados intentos fallidos. Cuenta bloqueada por ${attempt.lockoutSeconds} segundos.`,
          lockoutSeconds: attempt.lockoutSeconds,
        };
      }
      return {
        ok: false,
        message: `Contraseña incorrecta. Te quedan ${attempt.remainingAttempts} intento(s) antes del bloqueo.`,
        remainingAttempts: attempt.remainingAttempts,
      };
    }

    // 4. Si la contraseña es válida, limpiar bloqueos de rate limit
    clearRateLimit(cleanEmail);

    // 5. Validar estado si es PyME
    if (user.role === 'PYME_ADMIN' && user.pymeId) {
      const pyme = pymes.find((p) => p.id === user.pymeId);
      if (!pyme) {
        return { ok: false, message: 'La empresa vinculada a esta cuenta no fue encontrada.' };
      }
      if (!pyme.active) {
        return { ok: false, message: 'Esta cuenta PyME se encuentra temporalmente suspendida por la administración.' };
      }
      setCurrentPymeId(pyme.id);
      setRole('PYME_ADMIN');
      setCurrentUser(user);
      return { ok: true, message: `Bienvenido al panel privado de ${pyme.businessName}` };
    }

    if (user.role === 'SUPER_ADMIN') {
      setRole('SUPER_ADMIN');
      setCurrentUser(user);
      return { ok: true, message: 'Acceso autorizado como Administrador Global NexoPyME' };
    }

    if (user.role === 'CLIENT_USER') {
      setRole('CLIENT_USER');
      setCurrentUser(user);
      return { ok: true, message: `¡Hola de nuevo, ${user.name}! Sesión de cliente iniciada.` };
    }

    return { ok: false, message: 'Rol de usuario desconocido.' };
  };

  /**
   * Registro de un nuevo Usuario Cliente (acceso exclusivo a vista cliente)
   */
  const registerClient = async (data: RegisterClientInput): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();

    if (!cleanName || !cleanEmail || !data.password) {
      return { ok: false, message: 'Por favor completa todos los campos requeridos.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { ok: false, message: 'El correo electrónico ingresado no tiene un formato válido.' };
    }

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Ya existe una cuenta registrada con este correo electrónico.' };
    }

    if (!isPasswordStrong(data.password)) {
      return {
        ok: false,
        message: 'La contraseña debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas y números o símbolos.',
      };
    }

    const { salt, hash } = await hashPassword(data.password);
    const newClientUser: UserAccount = {
      id: `usr-client-${Date.now()}`,
      email: cleanEmail,
      name: cleanName,
      role: 'CLIENT_USER',
      phone: data.phone?.trim(),
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setUsers((prev) => [...prev, newClientUser]);
    setCurrentUser(newClientUser);
    setRole('CLIENT_USER');

    return { ok: true, message: '¡Cuenta de cliente creada exitosamente!' };
  };

  /**
   * Registro público de una nueva PyME con su propio login y contraseña segura
   */
  const registerPyme = async (data: RegisterPymeInput): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = data.adminEmail.trim().toLowerCase();
    const cleanBusinessName = data.businessName.trim();

    if (!cleanBusinessName || !cleanEmail || !data.adminPassword || !data.address || !data.branchManagerName) {
      return { ok: false, message: 'Por favor completa todos los campos obligatorios para registrar la empresa.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { ok: false, message: 'El correo corporativo no tiene un formato válido.' };
    }

    if (users.some((u) => u.email.toLowerCase() === cleanEmail) || pymes.some((p) => p.ownerEmail.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Este correo ya se encuentra registrado en la plataforma.' };
    }

    if (!isPasswordStrong(data.adminPassword)) {
      return {
        ok: false,
        message: 'La contraseña de la PyME debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas y números.',
      };
    }

    const newPymeId = `pyme-${Date.now().toString().slice(-4)}`;
    const initials = cleanBusinessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

    const logo = data.logoUrl || createSvgLogo(initials || 'PYME', cleanBusinessName, data.accentColor);

    const newPyme: PymeTenant = {
      id: newPymeId,
      businessName: cleanBusinessName,
      ownerEmail: cleanEmail,
      rubro: data.rubro.trim() || 'Comercio General',
      city: data.city.trim() || 'Chile',
      accentColor: data.accentColor || '#4f46e5',
      active: true,
      createdAt: new Date().toISOString().split('T')[0],
      logoUrl: logo,
      address: data.address.trim(),
      branchManagerName: data.branchManagerName.trim(),
      branchManagerRole: data.branchManagerRole?.trim() || 'Encargado de Sede',
      branchManagerPhone: data.branchManagerPhone.trim(),
      branchManagerEmail: data.branchManagerEmail?.trim() || cleanEmail,
      branchHours: data.branchHours.trim() || 'Lunes a Viernes: 09:00 a 19:00 hrs',
      mapQuery: data.mapQuery?.trim() || `${data.address}, ${data.city}, Chile`,
    };

    // Hashear contraseña segura
    const { salt, hash } = await hashPassword(data.adminPassword);
    const newAdminUser: UserAccount = {
      id: `usr-pyme-${Date.now()}`,
      email: cleanEmail,
      name: data.adminName?.trim() || cleanBusinessName,
      role: 'PYME_ADMIN',
      pymeId: newPymeId,
      passwordSalt: salt,
      passwordHash: hash,
      phone: data.branchManagerPhone.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };

    // Persistir PyME, Usuario, Categoría base y Pago base
    setPymes((prev) => [newPyme, ...prev]);
    setUsers((prev) => [...prev, newAdminUser]);
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, pymeId: newPymeId, name: 'General', color: newPyme.accentColor },
    ]);
    setPayments((prev) => [
      ...prev,
      {
        id: `pay-${Date.now()}`,
        pymeId: newPymeId,
        name: 'Transferencia Bancaria Directa',
        type: 'TRANSFERENCIA',
        instructions: `Transferir a ${newPyme.businessName} · Notificar comprobante a ${cleanEmail}`,
        enabled: true,
      },
    ]);

    // Iniciar sesión inmediatamente en la nueva empresa
    setCurrentPymeId(newPymeId);
    setCurrentUser(newAdminUser);
    setRole('PYME_ADMIN');

    return { ok: true, message: `¡Empresa ${newPyme.businessName} registrada con éxito!` };
  };

  const logout = () => {
    setRole('PUBLIC_STORE');
    setCurrentUser(null);
  };

  const updatePyme = (pymeId: string, updates: Partial<PymeTenant>) => {
    setPymes((prev) =>
      prev.map((p) => (p.id === pymeId ? { ...p, ...updates } : p))
    );
  };

  const createPyme = async (
    data: Omit<PymeTenant, 'id' | 'createdAt' | 'active'>,
    initialPassword = 'Pyme#2026!Secure'
  ) => {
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

    const { salt, hash } = await hashPassword(initialPassword);
    const newAdminUser: UserAccount = {
      id: `usr-pyme-${Date.now()}`,
      email: data.ownerEmail.toLowerCase(),
      name: data.businessName,
      role: 'PYME_ADMIN',
      pymeId: newId,
      passwordSalt: salt,
      passwordHash: hash,
      phone: data.branchManagerPhone,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setPymes((prev) => [newPyme, ...prev]);
    setUsers((prev) => [...prev, newAdminUser]);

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
      author: author.trim() || currentUser?.name || 'Cliente Verificado',
      rating: Math.min(5, Math.max(1, rating)),
      comment: comment.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const processStoreCheckout = (
    items: { productId: string; quantity: number }[],
    paymentMethodName: string,
    customerData?: { name: string; email: string; phone?: string }
  ) => {
    // 1. Descontar stock
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = items.find((i) => i.productId === prod.id);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought.quantity) };
      })
    );

    // 2. Registrar Pedido Formal
    const orderItems = items
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          price: prod.price,
          quantity: item.quantity,
          imageUrl: prod.imageUrl,
        };
      })
      .filter(Boolean) as CustomerOrder['items'];

    const total = orderItems.reduce((acc, i) => acc + i.price * i.quantity, 0);

    const newOrder: CustomerOrder = {
      id: `ord-${Date.now().toString().slice(-6)}`,
      pymeId: currentPyme.id,
      pymeName: currentPyme.businessName,
      customerEmail: customerData?.email || currentUser?.email || 'cliente@invitado.cl',
      customerName: customerData?.name || currentUser?.name || 'Cliente Invitado',
      customerPhone: customerData?.phone || currentUser?.phone || '',
      items: orderItems,
      totalAmount: total,
      paymentMethodName,
      status: 'CONFIRMADO',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setOrders((prev) => [newOrder, ...prev]);
  };

  const resetDemo = () => {
    clearAllStorage();
    setPymes(INITIAL_PYMES);
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setPayments(INITIAL_PAYMENTS);
    setReviews(INITIAL_REVIEWS);
    setUsers(INITIAL_USERS);
    setOrders(INITIAL_ORDERS);
    setCurrentPymeId('pyme-1');
    setRole('PUBLIC_STORE');
    setCurrentUser(null);
  };

  return (
    <TenantContext.Provider
      value={{
        theme,
        toggleTheme,
        role,
        setRole,
        currentUser,
        pymes,
        currentPyme,
        selectPymeById,
        selectStorePyme,
        login,
        registerClient,
        registerPyme,
        logout,
        pymeCategories,
        pymeProducts,
        pymePayments,
        pymeReviews,
        pymeOrders,
        clientOrders,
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
