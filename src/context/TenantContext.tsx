import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Category,
  CustomerOrder,
  LegalClaim,
  PaymentMethod,
  Product,
  ProductReview,
  PymeTenant,
  SecurityAuditEvent,
  SystemRole,
  UserAccount,
} from '../types/erp';
import {
  calculateChileanTax,
  formatChileanRut,
  generateSiiFolio,
  getDiscountPercent,
  isValidChileanRut,
} from '../utils/formatters';
import {
  checkRateLimit,
  clearRateLimit,
  createOtpChallenge,
  getDeviceFingerprintSummary,
  hashPassword,
  isPasswordStrong,
  type OtpChallenge,
  recordFailedAttempt,
  sanitizeText,
  signSessionToken,
  verifyOtpChallenge,
  verifyPassword,
  verifySessionToken,
} from '../utils/security';
import {
  clearAllStorage,
  createSvgLogo,
  INITIAL_AUDIT_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CLAIMS,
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

export type LegalSectionType = 'terms' | 'privacy' | 'consumer_rights' | 'claims';

interface RegisterPymeInput {
  businessName: string;
  razonSocial: string;
  rutEmpresa: string;
  legalRepRut: string;
  siiFolderCode: string;
  giroComercial: string;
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
  acceptedTerms: boolean;
}

interface RegisterClientInput {
  name: string;
  email: string;
  password: string;
  rut?: string;
  phone?: string;
  acceptedTerms: boolean;
}

export interface CheckoutLegalOptions {
  taxDocumentType: 'BOLETA' | 'FACTURA';
  buyerRut?: string;
  buyerRazonSocial?: string;
  buyerGiro?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  acceptedTerms: boolean;
}

export interface PymePublicStat {
  productCount: number;
  avgRating: number;
  reviewCount: number;
  maxDiscount: number;
}

interface TenantContextValue {
  role: SystemRole;
  setRole: (role: SystemRole) => void;
  currentUser: UserAccount | null;
  theme: 'light' | 'dark';
  setThemeMode: (mode: 'light' | 'dark') => void;
  toggleTheme: () => void;
  pymes: PymeTenant[];
  pendingPymes: PymeTenant[];
  currentPyme: PymeTenant;
  selectPymeById: (id: string) => void;
  selectStorePyme: (id: string) => void;

  // Explorador y Favoritos de PyMEs para Compradores
  favoritePymeIds: string[];
  toggleFavoritePyme: (pymeId: string) => void;
  pymeDirectoryStats: Record<string, PymePublicStat>;

  // Centro Legal Global
  legalModalSection: LegalSectionType | null;
  openLegalModal: (section: LegalSectionType) => void;
  closeLegalModal: () => void;

  // Autenticación Unificada con 2FA, Firma HMAC y Auditoría
  login: (
    email: string,
    password: string
  ) => Promise<{
    ok: boolean;
    message: string;
    requiresTwoFactor?: boolean;
    simulatedDeviceCode?: string;
    resolvedRole?: SystemRole;
    remainingAttempts?: number;
    lockoutSeconds?: number;
  }>;
  verifyTwoFactorLogin: (code: string) => Promise<{ ok: boolean; message: string }>;
  resendTwoFactorCode: () => string | null;
  toggleCurrentUserTwoFactor: () => void;
  registerClient: (data: RegisterClientInput) => Promise<{ ok: boolean; message: string }>;
  registerPyme: (
    data: RegisterPymeInput
  ) => Promise<{ ok: boolean; pendingApproval?: boolean; message: string }>;
  logout: () => void;

  // Auditoría de Seguridad y Aprobación KYB (Super Admin)
  auditLogs: SecurityAuditEvent[];
  approvePymeApplication: (pymeId: string) => void;
  rejectPymeApplication: (pymeId: string, reason: string) => void;

  // Datos estrictamente aislados de la PyME activa
  pymeCategories: Category[];
  pymeProducts: Product[];
  pymePayments: PaymentMethod[];
  pymeReviews: ProductReview[];
  pymeOrders: CustomerOrder[];
  pymeClaims: LegalClaim[];

  // Datos del cliente autenticado
  clientOrders: CustomerOrder[];
  claims: LegalClaim[];

  // Reseñas y Libro de Reclamos SERNAC
  addReview: (productId: string, author: string, rating: number, comment: string) => void;
  submitLegalClaim: (
    data: Omit<LegalClaim, 'id' | 'ticketCode' | 'createdAt' | 'status'>
  ) => LegalClaim;
  updateClaimStatus: (claimId: string, status: LegalClaim['status']) => void;

  // Acciones PyME
  updatePyme: (pymeId: string, updates: Partial<PymeTenant>) => void;
  addCategory: (name: string, color: string) => Category;
  saveProduct: (data: Omit<Product, 'id' | 'pymeId'>, existingId?: string) => void;
  deleteProduct: (productId: string) => void;
  adjustStock: (productId: string, delta: number) => void;
  savePaymentMethod: (data: Omit<PaymentMethod, 'id' | 'pymeId'>, existingId?: string) => void;
  togglePaymentEnabled: (paymentId: string) => void;
  updateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;

  // Acciones Super Admin
  createPyme: (
    data: Omit<PymeTenant, 'id' | 'createdAt' | 'active'>,
    initialPassword?: string
  ) => Promise<void>;
  togglePymeActive: (pymeId: string) => void;

  // Checkout formal con DTE (Boleta/Factura) y desglose de IVA
  processStoreCheckout: (
    items: { productId: string; quantity: number }[],
    paymentMethodName: string,
    legalOptions: CheckoutLegalOptions
  ) => CustomerOrder;

  resetDemo: () => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

function formatNowTimestamp(): string {
  const d = new Date();
  const date = d.toISOString().split('T')[0];
  const time = d.toTimeString().split(' ')[0];
  return `${date} ${time}`;
}

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('erp_theme_mode_v2');
    if (saved === 'dark' || saved === 'light') return saved;
    // Por defecto inicia en modo claro para mostrar el color de fondo propio de cada PyME
    return 'light';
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
  const [claims, setClaims] = useState<LegalClaim[]>(() =>
    loadState(KEYS.CLAIMS, INITIAL_CLAIMS)
  );
  const [auditLogs, setAuditLogs] = useState<SecurityAuditEvent[]>(() =>
    loadState(KEYS.AUDIT, INITIAL_AUDIT_LOGS)
  );
  const [currentPymeId, setCurrentPymeId] = useState<string>(() =>
    loadState(`${KEYS.SESSION}_pymeId`, 'pyme-1')
  );
  const [favoritePymeIds, setFavoritePymeIds] = useState<string[]>(() =>
    loadState(KEYS.FAVORITES, ['pyme-1'])
  );
  const [legalModalSection, setLegalModalSection] = useState<LegalSectionType | null>(null);

  // Estado transitorio para verificación de Segundo Factor (2FA)
  const [pending2FAUser, setPending2FAUser] = useState<UserAccount | null>(null);
  const [otpChallenge, setOtpChallenge] = useState<OtpChallenge | null>(null);

  const appendAudit = (
    severity: SecurityAuditEvent['severity'],
    eventType: SecurityAuditEvent['eventType'],
    actorEmail: string,
    description: string
  ) => {
    const entry: SecurityAuditEvent = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formatNowTimestamp(),
      severity,
      eventType,
      actorEmail,
      deviceInfo: getDeviceFingerprintSummary(),
      description,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 80));
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('erp_theme_mode_v2', theme);
  }, [theme]);

  // Verificación criptográfica HMAC de integridad de sesión contra manipulación en localStorage
  useEffect(() => {
    if (!currentUser) return;
    const savedSig = sessionStorage.getItem(`${KEYS.SESSION}_hmac`);
    if (!savedSig) {
      // Firmar sesión inicial restaurada legítimamente
      signSessionToken(currentUser.id, currentUser.role, currentUser.pymeId || '').then((sig) => {
        sessionStorage.setItem(`${KEYS.SESSION}_hmac`, sig);
      });
      return;
    }

    // Validar que el rol activo no haya sido escalado ilícitamente respecto al usuario firmado
    const roleEscalated =
      (role === 'SUPER_ADMIN' && currentUser.role !== 'SUPER_ADMIN') ||
      (role === 'PYME_ADMIN' && currentUser.role !== 'PYME_ADMIN' && currentUser.role !== 'SUPER_ADMIN');

    verifySessionToken(currentUser.id, currentUser.role, currentUser.pymeId || '', savedSig).then(
      (valid) => {
        if (!valid || roleEscalated) {
          appendAudit(
            'CRITICAL',
            'SESSION_TAMPER_BLOCKED',
            currentUser.email,
            'Firma HMAC inválida o intento de escalamiento de privilegios detectado. Sesión revocada.'
          );
          sessionStorage.removeItem(`${KEYS.SESSION}_hmac`);
          setCurrentUser(null);
          setRole('PUBLIC_STORE');
        }
      }
    );
  }, [role, currentUser]);

  const establishSignedSession = async (user: UserAccount, targetRole: SystemRole, pymeId?: string) => {
    const sig = await signSessionToken(user.id, user.role, user.pymeId || '');
    sessionStorage.setItem(`${KEYS.SESSION}_hmac`, sig);
    if (pymeId) setCurrentPymeId(pymeId);
    setCurrentUser(user);
    setRole(targetRole);
  };

  const setThemeMode = (mode: 'light' | 'dark') => {
    setTheme(mode);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const openLegalModal = (section: LegalSectionType) => setLegalModalSection(section);
  const closeLegalModal = () => setLegalModalSection(null);

  useEffect(() => saveState(KEYS.USERS, users), [users]);
  useEffect(() => saveState(KEYS.PYMES, pymes), [pymes]);
  useEffect(() => saveState(KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => saveState(KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveState(KEYS.PAYMENTS, payments), [payments]);
  useEffect(() => saveState(KEYS.REVIEWS, reviews), [reviews]);
  useEffect(() => saveState(KEYS.ORDERS, orders), [orders]);
  useEffect(() => saveState(KEYS.CLAIMS, claims), [claims]);
  useEffect(() => saveState(KEYS.AUDIT, auditLogs), [auditLogs]);
  useEffect(() => saveState(KEYS.FAVORITES, favoritePymeIds), [favoritePymeIds]);
  useEffect(() => saveState(`${KEYS.SESSION}_role`, role), [role]);
  useEffect(() => saveState(`${KEYS.SESSION}_user`, currentUser), [currentUser]);
  useEffect(() => saveState(`${KEYS.SESSION}_pymeId`, currentPymeId), [currentPymeId]);

  const toggleFavoritePyme = (pymeId: string) => {
    setFavoritePymeIds((prev) =>
      prev.includes(pymeId) ? prev.filter((id) => id !== pymeId) : [...prev, pymeId]
    );
  };

  const pendingPymes = useMemo(
    () => pymes.filter((p) => p.approvalStatus === 'PENDING_REVIEW'),
    [pymes]
  );

  const pymeDirectoryStats = useMemo(() => {
    const map: Record<string, PymePublicStat> = {};
    for (const p of pymes) {
      const pProds = products.filter((pr) => pr.pymeId === p.id && pr.active);
      const pRevs = reviews.filter((rv) => rv.pymeId === p.id);
      const avg =
        pRevs.length > 0
          ? Number((pRevs.reduce((acc, r) => acc + r.rating, 0) / pRevs.length).toFixed(1))
          : 5.0;
      const maxDiscount = pProds.reduce(
        (max, pr) => Math.max(max, getDiscountPercent(pr.price, pr.compareAtPrice)),
        0
      );
      map[p.id] = {
        productCount: pProds.length,
        avgRating: avg,
        reviewCount: pRevs.length,
        maxDiscount,
      };
    }
    return map;
  }, [pymes, products, reviews]);

  const currentPyme = useMemo(() => {
    const activeOnes = pymes.filter((p) => p.active);
    const found = pymes.find((p) => p.id === currentPymeId);
    if (found && (found.active || role === 'SUPER_ADMIN')) return found;
    return activeOnes[0] ?? pymes[0];
  }, [pymes, currentPymeId, role]);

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

  const pymeClaims = useMemo(
    () => claims.filter((cl) => cl.pymeId === currentPyme.id),
    [claims, currentPyme.id]
  );

  const clientOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((o) => o.customerEmail.toLowerCase() === currentUser.email.toLowerCase());
  }, [orders, currentUser]);

  const selectPymeById = (id: string) => setCurrentPymeId(id);
  const selectStorePyme = (id: string) => setCurrentPymeId(id);

  /**
   * Paso 1 de Login: Validación PBKDF2 + Rate Limit + Verificación KYB + Emisión 2FA si aplica
   */
  const login = async (
    email: string,
    password: string
  ): Promise<{
    ok: boolean;
    message: string;
    requiresTwoFactor?: boolean;
    simulatedDeviceCode?: string;
    resolvedRole?: SystemRole;
    remainingAttempts?: number;
    lockoutSeconds?: number;
  }> => {
    const cleanEmail = sanitizeText(email).toLowerCase();

    const rateCheck = checkRateLimit(cleanEmail);
    if (!rateCheck.allowed) {
      return {
        ok: false,
        message: `Cuenta bloqueada preventivamente por seguridad. Reintenta en ${rateCheck.remainingSeconds}s.`,
        lockoutSeconds: rateCheck.remainingSeconds,
      };
    }

    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      const attempt = recordFailedAttempt(cleanEmail);
      appendAudit(
        attempt.locked ? 'CRITICAL' : 'WARN',
        attempt.locked ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
        cleanEmail,
        attempt.locked
          ? `Cuenta bloqueada tras múltiples intentos fallidos sobre correo inexistente.`
          : `Intento de inicio de sesión con correo no registrado.`
      );
      return {
        ok: false,
        message: attempt.locked
          ? `Demasiados intentos fallidos. Acceso bloqueado por ${attempt.lockoutSeconds} segundos.`
          : `Credenciales inválidas. Intentos restantes: ${attempt.remainingAttempts}.`,
        remainingAttempts: attempt.remainingAttempts,
        lockoutSeconds: attempt.lockoutSeconds,
      };
    }

    const isValid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!isValid) {
      const attempt = recordFailedAttempt(cleanEmail);
      appendAudit(
        attempt.locked ? 'CRITICAL' : 'WARN',
        attempt.locked ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
        cleanEmail,
        attempt.locked
          ? `Cuenta bloqueada temporalmente por exceso de contraseñas erróneas.`
          : `Contraseña inválida detectada (quedan ${attempt.remainingAttempts} intentos).`
      );
      return {
        ok: false,
        message: attempt.locked
          ? `Demasiados intentos fallidos. Acceso bloqueado por ${attempt.lockoutSeconds} segundos.`
          : `Contraseña incorrecta. Intentos restantes: ${attempt.remainingAttempts}.`,
        remainingAttempts: attempt.remainingAttempts,
        lockoutSeconds: attempt.lockoutSeconds,
      };
    }

    clearRateLimit(cleanEmail);

    // Si es PyME Admin, validar que la empresa haya sido aprobada fidedignamente por Super Admin
    if (user.role === 'PYME_ADMIN' && user.pymeId) {
      const pyme = pymes.find((p) => p.id === user.pymeId);
      if (!pyme) {
        return { ok: false, message: 'La empresa vinculada a esta cuenta no fue encontrada.' };
      }
      if (pyme.approvalStatus === 'PENDING_REVIEW') {
        return {
          ok: false,
          message: `Tu solicitud para "${pyme.businessName}" (RUT ${pyme.rutEmpresa}) está pendiente de validación de antecedentes fidedignos por el Administrador Global.`,
        };
      }
      if (pyme.approvalStatus === 'REJECTED') {
        return {
          ok: false,
          message: `Solicitud comercial rechazada por auditoría: ${pyme.rejectionReason || 'Antecedentes no verificables'}.`,
        };
      }
      if (!pyme.active) {
        return {
          ok: false,
          message: 'Esta cuenta comercial se encuentra suspendida temporalmente por auditoría.',
        };
      }
    }

    // Si la cuenta tiene activo Segundo Factor (2FA), emitir desafío criptográfico de 6 dígitos
    if (user.twoFactorEnabled) {
      const challenge = createOtpChallenge(cleanEmail);
      setPending2FAUser(user);
      setOtpChallenge(challenge);
      return {
        ok: true,
        requiresTwoFactor: true,
        simulatedDeviceCode: challenge.code,
        message: 'Contraseña verificada. Ingresa el código de seguridad 2FA de 6 dígitos.',
      };
    }

    // Completar login directo (ej: cuentas comprador sin 2FA obligatorio)
    await establishSignedSession(
      user,
      user.role,
      user.role === 'PYME_ADMIN' ? user.pymeId : undefined
    );
    appendAudit(
      'INFO',
      'LOGIN_SUCCESS',
      user.email,
      `Inicio de sesión exitoso (${user.role}) con firma de sesión HMAC-SHA256.`
    );

    return {
      ok: true,
      resolvedRole: user.role,
      message: `¡Hola ${user.name}! Cargando tu entorno automáticamente...`,
    };
  };

  /**
   * Paso 2 de Login: Verificación constante de código 2FA de 6 dígitos
   */
  const verifyTwoFactorLogin = async (
    code: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!pending2FAUser) {
      return { ok: false, message: 'Sesión 2FA expirada. Vuelve a ingresar tus credenciales.' };
    }

    const check = verifyOtpChallenge(otpChallenge, code);
    if (!check.valid) {
      appendAudit(
        'WARN',
        'LOGIN_FAILED',
        pending2FAUser.email,
        `Código 2FA inválido ingresado durante autenticación.`
      );
      return { ok: false, message: check.reason || 'Código 2FA inválido.' };
    }

    const user = pending2FAUser;
    setPending2FAUser(null);
    setOtpChallenge(null);

    await establishSignedSession(
      user,
      user.role,
      user.role === 'PYME_ADMIN' ? user.pymeId : undefined
    );

    appendAudit(
      'INFO',
      'LOGIN_2FA_SUCCESS',
      user.email,
      `Acceso verificado con Doble Factor (2FA + PBKDF2 + Firma HMAC) para rol ${user.role}.`
    );

    if (user.role === 'SUPER_ADMIN') {
      return {
        ok: true,
        message: 'Identidad 2FA confirmada · Abriendo Consola Maestra y Solicitudes KYB...',
      };
    }
    if (user.role === 'PYME_ADMIN') {
      const pyme = pymes.find((p) => p.id === user.pymeId);
      return {
        ok: true,
        message: `Identidad 2FA confirmada · Abriendo panel privado de ${pyme?.businessName || user.name}...`,
      };
    }
    return { ok: true, message: `Identidad 2FA confirmada · Bienvenido, ${user.name}.` };
  };

  const resendTwoFactorCode = (): string | null => {
    if (!pending2FAUser) return null;
    const fresh = createOtpChallenge(pending2FAUser.email);
    setOtpChallenge(fresh);
    return fresh.code;
  };

  const toggleCurrentUserTwoFactor = () => {
    if (!currentUser) return;
    const updatedValue = !currentUser.twoFactorEnabled;
    const updatedUser: UserAccount = { ...currentUser, twoFactorEnabled: updatedValue };
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
  };

  const registerClient = async (data: RegisterClientInput): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = sanitizeText(data.email).toLowerCase();
    const cleanName = sanitizeText(data.name);

    if (!cleanName || !cleanEmail || !data.password) {
      return { ok: false, message: 'Completa todos los campos obligatorios.' };
    }
    if (!data.acceptedTerms) {
      return {
        ok: false,
        message: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad (Ley 19.628).',
      };
    }
    if (data.rut && data.rut.trim() && !isValidChileanRut(data.rut)) {
      return { ok: false, message: 'El RUT ingresado no es válido (verificación Módulo 11).' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { ok: false, message: 'El formato del correo electrónico no es válido.' };
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Ya existe una cuenta registrada con este correo electrónico.' };
    }
    if (!isPasswordStrong(data.password)) {
      return {
        ok: false,
        message: 'La contraseña requiere mínimo 8 caracteres con mayúsculas, minúsculas y números o símbolos.',
      };
    }

    const { salt, hash } = await hashPassword(data.password);
    const today = new Date().toISOString().split('T')[0];
    const newClientUser: UserAccount = {
      id: `usr-client-${Date.now()}`,
      email: cleanEmail,
      name: cleanName,
      role: 'CLIENT_USER',
      rut: data.rut ? formatChileanRut(data.rut) : undefined,
      phone: data.phone ? sanitizeText(data.phone) : undefined,
      twoFactorEnabled: false,
      passwordSalt: salt,
      passwordHash: hash,
      acceptedTermsAt: today,
      createdAt: today,
    };

    setUsers((prev) => [...prev, newClientUser]);
    await establishSignedSession(newClientUser, 'CLIENT_USER');
    appendAudit('INFO', 'LOGIN_SUCCESS', cleanEmail, 'Nueva cuenta de comprador registrada y autenticada.');

    return { ok: true, message: '¡Cuenta creada! Cargando tu sesión automáticamente...' };
  };

  /**
   * Envío de Solicitud Formal de Ingreso de PyME (Queda en revisión KYB para validar que sea fidedigna)
   */
  const registerPyme = async (
    data: RegisterPymeInput
  ): Promise<{ ok: boolean; pendingApproval?: boolean; message: string }> => {
    const cleanEmail = sanitizeText(data.adminEmail).toLowerCase();
    const cleanBusinessName = sanitizeText(data.businessName);
    const cleanRazonSocial = sanitizeText(data.razonSocial);
    const formattedRut = formatChileanRut(data.rutEmpresa);
    const formattedRepRut = formatChileanRut(data.legalRepRut);
    const cleanSiiCode = sanitizeText(data.siiFolderCode).toUpperCase();

    if (
      !cleanBusinessName ||
      !cleanRazonSocial ||
      !formattedRut ||
      !formattedRepRut ||
      !cleanSiiCode ||
      !cleanEmail ||
      !data.adminPassword ||
      !data.address ||
      !data.branchManagerName
    ) {
      return {
        ok: false,
        message: 'Completa todos los antecedentes tributarios, representante legal y carpeta SII.',
      };
    }

    if (!isValidChileanRut(formattedRut)) {
      return {
        ok: false,
        message: 'El RUT de la empresa no es válido según validación tributaria Módulo 11.',
      };
    }

    if (!isValidChileanRut(formattedRepRut)) {
      return {
        ok: false,
        message: 'El RUT del Representante Legal no es válido según validación Módulo 11.',
      };
    }

    if (!data.acceptedTerms) {
      return {
        ok: false,
        message: 'Debes firmar la declaración jurada de veracidad de antecedentes comerciales.',
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { ok: false, message: 'El correo corporativo no tiene un formato válido.' };
    }

    if (
      users.some((u) => u.email.toLowerCase() === cleanEmail) ||
      pymes.some((p) => p.ownerEmail.toLowerCase() === cleanEmail)
    ) {
      return { ok: false, message: 'Este correo corporativo ya posee un registro o solicitud activa.' };
    }

    if (!isPasswordStrong(data.adminPassword)) {
      return {
        ok: false,
        message: 'La contraseña requiere mínimo 8 caracteres, mayúsculas, minúsculas y números.',
      };
    }

    const newPymeId = `pyme-${Date.now().toString().slice(-4)}`;
    const initials = cleanBusinessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

    const logo = data.logoUrl || createSvgLogo(initials || 'PYM', cleanBusinessName, data.accentColor);
    const today = new Date().toISOString().split('T')[0];

    const newPyme: PymeTenant = {
      id: newPymeId,
      businessName: cleanBusinessName,
      razonSocial: cleanRazonSocial,
      rutEmpresa: formattedRut,
      legalRepRut: formattedRepRut,
      siiFolderCode: cleanSiiCode,
      giroComercial: sanitizeText(data.giroComercial) || sanitizeText(data.rubro) || 'Comercio Minorista',
      ownerEmail: cleanEmail,
      rubro: sanitizeText(data.rubro) || 'Comercio General',
      city: sanitizeText(data.city) || 'Chile',
      accentColor: data.accentColor || '#4f46e5',
      active: false, // Permanece inactiva hasta que Super Admin valide que es fidedigna
      approvalStatus: 'PENDING_REVIEW',
      createdAt: today,
      logoUrl: logo,
      address: sanitizeText(data.address),
      branchManagerName: sanitizeText(data.branchManagerName),
      branchManagerRole: sanitizeText(data.branchManagerRole || 'Representante Legal'),
      branchManagerPhone: sanitizeText(data.branchManagerPhone),
      branchManagerEmail: sanitizeText(data.branchManagerEmail || cleanEmail),
      branchHours: sanitizeText(data.branchHours || 'Lunes a Viernes: 09:00 a 19:00 hrs'),
      mapQuery: `${sanitizeText(data.address)}, ${sanitizeText(data.city)}, Chile`,
      allowsRetracto: true,
      dispatchInfo: `Retiro gratuito en sede ${sanitizeText(data.city)} y despacho coordinado`,
    };

    const { salt, hash } = await hashPassword(data.adminPassword);
    const newAdminUser: UserAccount = {
      id: `usr-pyme-${Date.now()}`,
      email: cleanEmail,
      name: sanitizeText(data.adminName || cleanBusinessName),
      role: 'PYME_ADMIN',
      pymeId: newPymeId,
      rut: formattedRut,
      twoFactorEnabled: true, // Toda cuenta PyME nace protegida con 2FA
      passwordSalt: salt,
      passwordHash: hash,
      phone: sanitizeText(data.branchManagerPhone),
      acceptedTermsAt: today,
      createdAt: today,
    };

    setPymes((prev) => [newPyme, ...prev]);
    setUsers((prev) => [...prev, newAdminUser]);
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, pymeId: newPymeId, name: 'Destacados', color: newPyme.accentColor },
    ]);
    setPayments((prev) => [
      ...prev,
      {
        id: `pay-${Date.now()}`,
        pymeId: newPymeId,
        name: 'Transferencia Bancaria / DTE Electrónico',
        type: 'TRANSFERENCIA',
        instructions: `Transferir a ${cleanRazonSocial} · RUT ${formattedRut} · Enviar comprobante a ${cleanEmail}`,
        enabled: true,
      },
    ]);

    appendAudit(
      'INFO',
      'KYB_SUBMITTED',
      cleanEmail,
      `Nueva solicitud de admisión PyME recibida: ${cleanRazonSocial} (RUT ${formattedRut} · Carpeta ${cleanSiiCode}).`
    );

    return {
      ok: true,
      pendingApproval: true,
      message: `¡Solicitud enviada a Auditoría! Un Administrador Global validará el RUT ${formattedRut} y la carpeta ${cleanSiiCode} antes de publicar tu tienda.`,
    };
  };

  /**
   * Acciones exclusivas de Super Admin para validar PyMEs fidedignas
   */
  const approvePymeApplication = (pymeId: string) => {
    const target = pymes.find((p) => p.id === pymeId);
    if (!target) return;
    const today = new Date().toISOString().split('T')[0];
    setPymes((prev) =>
      prev.map((p) =>
        p.id === pymeId
          ? {
              ...p,
              approvalStatus: 'APPROVED',
              active: true,
              verifiedAt: today,
              rejectionReason: undefined,
            }
          : p
      )
    );
    appendAudit(
      'INFO',
      'KYB_APPROVED',
      currentUser?.email || 'admin@plataforma.cl',
      `PyME verificada como fidedigna y activada: ${target.razonSocial} (RUT ${target.rutEmpresa}).`
    );
  };

  const rejectPymeApplication = (pymeId: string, reason: string) => {
    const target = pymes.find((p) => p.id === pymeId);
    if (!target) return;
    const cleanReason = sanitizeText(reason) || 'Inconsistencia en antecedentes tributarios SII.';
    setPymes((prev) =>
      prev.map((p) =>
        p.id === pymeId
          ? {
              ...p,
              approvalStatus: 'REJECTED',
              active: false,
              rejectionReason: cleanReason,
            }
          : p
      )
    );
    appendAudit(
      'WARN',
      'KYB_REJECTED',
      currentUser?.email || 'admin@plataforma.cl',
      `Solicitud de PyME rechazada (${target.razonSocial} · RUT ${target.rutEmpresa}). Motivo: ${cleanReason}`
    );
  };

  const logout = () => {
    sessionStorage.removeItem(`${KEYS.SESSION}_hmac`);
    setPending2FAUser(null);
    setOtpChallenge(null);
    setRole('PUBLIC_STORE');
    setCurrentUser(null);
  };

  const updatePyme = (pymeId: string, updates: Partial<PymeTenant>) => {
    setPymes((prev) => prev.map((p) => (p.id === pymeId ? { ...p, ...updates } : p)));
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

    const today = new Date().toISOString().split('T')[0];
    const newPyme: PymeTenant = {
      ...data,
      id: newId,
      active: true,
      approvalStatus: 'APPROVED',
      verifiedAt: today,
      createdAt: today,
      logoUrl: data.logoUrl || createSvgLogo(initials, data.businessName, data.accentColor),
    };

    const { salt, hash } = await hashPassword(initialPassword);
    const newAdminUser: UserAccount = {
      id: `usr-pyme-${Date.now()}`,
      email: data.ownerEmail.toLowerCase(),
      name: data.businessName,
      role: 'PYME_ADMIN',
      pymeId: newId,
      rut: data.rutEmpresa,
      twoFactorEnabled: true,
      passwordSalt: salt,
      passwordHash: hash,
      phone: data.branchManagerPhone,
      createdAt: today,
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
        instructions: `Transferencia a ${data.razonSocial} · RUT ${data.rutEmpresa} (${data.ownerEmail})`,
        enabled: true,
      },
    ]);

    appendAudit(
      'INFO',
      'KYB_APPROVED',
      currentUser?.email || 'admin@plataforma.cl',
      `Alta directa verificada por Super Admin: ${data.razonSocial} (RUT ${data.rutEmpresa}).`
    );
  };

  const togglePymeActive = (pymeId: string) => {
    setPymes((prev) => prev.map((p) => (p.id === pymeId ? { ...p, active: !p.active } : p)));
  };

  const addCategory = (name: string, color: string): Category => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      pymeId: currentPyme.id,
      name: sanitizeText(name),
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
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  };

  const savePaymentMethod = (data: Omit<PaymentMethod, 'id' | 'pymeId'>, existingId?: string) => {
    if (existingId) {
      setPayments((prev) =>
        prev.map((pm) =>
          pm.id === existingId ? { ...data, id: existingId, pymeId: currentPyme.id } : pm
        )
      );
    } else {
      setPayments((prev) => [...prev, { ...data, id: `pay-${Date.now()}`, pymeId: currentPyme.id }]);
    }
  };

  const togglePaymentEnabled = (paymentId: string) => {
    setPayments((prev) =>
      prev.map((pm) => (pm.id === paymentId ? { ...pm, enabled: !pm.enabled } : pm))
    );
  };

  const updateOrderStatus = (orderId: string, status: CustomerOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const addReview = (productId: string, author: string, rating: number, comment: string) => {
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      pymeId: currentPyme.id,
      author: sanitizeText(author) || currentUser?.name || 'Cliente Verificado',
      rating: Math.min(5, Math.max(1, rating)),
      comment: sanitizeText(comment),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const submitLegalClaim = (
    data: Omit<LegalClaim, 'id' | 'ticketCode' | 'createdAt' | 'status'>
  ): LegalClaim => {
    const newClaim: LegalClaim = {
      ...data,
      customerName: sanitizeText(data.customerName),
      detail: sanitizeText(data.detail),
      id: `clm-${Date.now()}`,
      ticketCode: `SERNAC-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'RECIBIDO',
    };
    setClaims((prev) => [newClaim, ...prev]);
    return newClaim;
  };

  const updateClaimStatus = (claimId: string, status: LegalClaim['status']) => {
    setClaims((prev) => prev.map((c) => (c.id === claimId ? { ...c, status } : c)));
  };

  const processStoreCheckout = (
    items: { productId: string; quantity: number }[],
    paymentMethodName: string,
    legalOptions: CheckoutLegalOptions
  ): CustomerOrder => {
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = items.find((i) => i.productId === prod.id);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought.quantity) };
      })
    );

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

    const grossTotal = orderItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const tax = calculateChileanTax(grossTotal);

    const newOrder: CustomerOrder = {
      id: `ord-${Date.now().toString().slice(-6)}`,
      folioSii: generateSiiFolio(legalOptions.taxDocumentType),
      taxDocumentType: legalOptions.taxDocumentType,
      buyerRut: legalOptions.buyerRut ? formatChileanRut(legalOptions.buyerRut) : currentUser?.rut,
      buyerRazonSocial: legalOptions.buyerRazonSocial
        ? sanitizeText(legalOptions.buyerRazonSocial)
        : undefined,
      buyerGiro: legalOptions.buyerGiro ? sanitizeText(legalOptions.buyerGiro) : undefined,
      pymeId: currentPyme.id,
      pymeName: currentPyme.businessName,
      pymeRut: currentPyme.rutEmpresa,
      customerEmail: sanitizeText(
        legalOptions.customerEmail || currentUser?.email || 'comprador@cliente.cl'
      ),
      customerName: sanitizeText(
        legalOptions.customerName || currentUser?.name || 'Comprador Verificado'
      ),
      customerPhone: sanitizeText(legalOptions.customerPhone || currentUser?.phone || ''),
      items: orderItems,
      netAmount: tax.net,
      ivaAmount: tax.iva,
      totalAmount: tax.total,
      paymentMethodName,
      acceptedTerms: legalOptions.acceptedTerms,
      status: 'CONFIRMADO',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const resetDemo = () => {
    clearAllStorage();
    sessionStorage.removeItem(`${KEYS.SESSION}_hmac`);
    setPymes(INITIAL_PYMES);
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setPayments(INITIAL_PAYMENTS);
    setReviews(INITIAL_REVIEWS);
    setUsers(INITIAL_USERS);
    setOrders(INITIAL_ORDERS);
    setClaims(INITIAL_CLAIMS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setFavoritePymeIds(['pyme-1']);
    setCurrentPymeId('pyme-1');
    setRole('PUBLIC_STORE');
    setCurrentUser(null);
  };

  return (
    <TenantContext.Provider
      value={{
        theme,
        setThemeMode,
        toggleTheme,
        role,
        setRole,
        currentUser,
        pymes,
        pendingPymes,
        currentPyme,
        selectPymeById,
        selectStorePyme,
        favoritePymeIds,
        toggleFavoritePyme,
        pymeDirectoryStats,
        legalModalSection,
        openLegalModal,
        closeLegalModal,
        login,
        verifyTwoFactorLogin,
        resendTwoFactorCode,
        toggleCurrentUserTwoFactor,
        registerClient,
        registerPyme,
        logout,
        auditLogs,
        approvePymeApplication,
        rejectPymeApplication,
        pymeCategories,
        pymeProducts,
        pymePayments,
        pymeReviews,
        pymeOrders,
        pymeClaims,
        clientOrders,
        claims,
        addReview,
        submitLegalClaim,
        updateClaimStatus,
        updatePyme,
        createPyme,
        togglePymeActive,
        addCategory,
        saveProduct,
        deleteProduct,
        adjustStock,
        savePaymentMethod,
        togglePaymentEnabled,
        updateOrderStatus,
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
