import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  User,
  UserCheck,
  Wand2,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatChileanRut, isValidChileanRut } from '../../utils/formatters';
import { evaluatePasswordStrength, generateSecurePassword } from '../../utils/security';
import { DEMO_CREDENTIALS } from '../../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    login,
    verifyTwoFactorLogin,
    resendTwoFactorCode,
    registerClient,
    registerPyme,
    openLegalModal,
  } = useTenant();

  const [view, setView] = useState<'login' | 'two_factor' | 'register'>('login');
  const [registerAccountType, setRegisterAccountType] = useState<'personal' | 'business'>('personal');
  const [showDemoAccounts, setShowDemoAccounts] = useState(true);

  // Estados de Login Unificado
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Estados de Verificación 2FA (Segundo Factor Criptográfico)
  const [otpInput, setOtpInput] = useState('');
  const [simulatedDeviceCode, setSimulatedDeviceCode] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Estados de Registro Cuenta Comprador
  const [clientName, setClientName] = useState('');
  const [clientRut, setClientRut] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientPassword, setClientPassword] = useState('');
  const [clientAcceptedTerms, setClientAcceptedTerms] = useState(false);
  const [showClientPassword, setShowClientPassword] = useState(false);
  const [clientLoading, setClientLoading] = useState(false);
  const [clientFeedback, setClientFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Estados de Solicitud de Admisión Fidedigna de PyME (KYB)
  const [pymeForm, setPymeForm] = useState({
    businessName: '',
    razonSocial: '',
    rutEmpresa: '',
    legalRepRut: '',
    siiFolderCode: '',
    giroComercial: '',
    rubro: '',
    city: 'Valparaíso',
    accentColor: BRAND_COLORS[0],
    address: '',
    branchManagerName: '',
    branchManagerRole: 'Representante Legal',
    branchManagerPhone: '+56 9 ',
    branchManagerEmail: '',
    branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
    adminEmail: '',
    adminPassword: '',
    adminPasswordConfirm: '',
    adminName: '',
    acceptedTerms: false,
  });
  const [showPymePassword, setShowPymePassword] = useState(false);
  const [pymeLoading, setPymeLoading] = useState(false);
  const [pymeFeedback, setPymeFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setView('login');
      setLoginFeedback(null);
      setOtpFeedback(null);
      setOtpInput('');
      setClientFeedback(null);
      setPymeFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const clientStrength = evaluatePasswordStrength(clientPassword);
  const pymeStrength = evaluatePasswordStrength(pymeForm.adminPassword);

  const executeLogin = async (emailToUse: string, passwordToUse: string) => {
    setLoginLoading(true);
    setLoginFeedback(null);

    const res = await login(emailToUse, passwordToUse);
    setLoginLoading(false);

    if (res.ok && res.requiresTwoFactor) {
      setSimulatedDeviceCode(res.simulatedDeviceCode || null);
      setOtpInput('');
      setOtpFeedback(null);
      setView('two_factor');
      return;
    }

    setLoginFeedback({ ok: res.ok, text: res.message });

    if (res.ok) {
      setTimeout(() => {
        onClose();
        setLoginEmail('');
        setLoginPassword('');
        setLoginFeedback(null);
      }, 600);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeLogin(loginEmail, loginPassword);
  };

  const handleQuickDemoLogin = async (email: string, password: string) => {
    setLoginEmail(email);
    setLoginPassword(password);
    await executeLogin(email, password);
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpLoading(true);
    setOtpFeedback(null);

    const res = await verifyTwoFactorLogin(otpInput);
    setOtpFeedback({ ok: res.ok, text: res.message });
    setOtpLoading(false);

    if (res.ok) {
      setTimeout(() => {
        onClose();
        setLoginEmail('');
        setLoginPassword('');
        setOtpInput('');
        setSimulatedDeviceCode(null);
      }, 650);
    }
  };

  const handleResendOtp = () => {
    const fresh = resendTwoFactorCode();
    if (fresh) {
      setSimulatedDeviceCode(fresh);
      setOtpInput('');
      setOtpFeedback({ ok: true, text: 'Nuevo código criptográfico de 6 dígitos emitido.' });
    }
  };

  const handleRegisterClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientLoading(true);
    setClientFeedback(null);

    const res = await registerClient({
      name: clientName,
      rut: clientRut,
      email: clientEmail,
      phone: clientPhone,
      password: clientPassword,
      acceptedTerms: clientAcceptedTerms,
    });

    setClientFeedback({ ok: res.ok, text: res.message });
    setClientLoading(false);

    if (res.ok) {
      setTimeout(() => {
        onClose();
      }, 650);
    }
  };

  const handleRegisterPymeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPymeLoading(true);
    setPymeFeedback(null);

    if (pymeForm.adminPassword !== pymeForm.adminPasswordConfirm) {
      setPymeFeedback({ ok: false, text: 'Las contraseñas ingresadas no coinciden.' });
      setPymeLoading(false);
      return;
    }

    const res = await registerPyme({
      businessName: pymeForm.businessName,
      razonSocial: pymeForm.razonSocial,
      rutEmpresa: pymeForm.rutEmpresa,
      legalRepRut: pymeForm.legalRepRut,
      siiFolderCode: pymeForm.siiFolderCode,
      giroComercial: pymeForm.giroComercial || pymeForm.rubro,
      rubro: pymeForm.rubro,
      city: pymeForm.city,
      accentColor: pymeForm.accentColor,
      address: pymeForm.address,
      branchManagerName: pymeForm.branchManagerName,
      branchManagerRole: pymeForm.branchManagerRole,
      branchManagerPhone: pymeForm.branchManagerPhone,
      branchManagerEmail: pymeForm.branchManagerEmail,
      branchHours: pymeForm.branchHours,
      adminEmail: pymeForm.adminEmail,
      adminPassword: pymeForm.adminPassword,
      adminName: pymeForm.adminName || pymeForm.branchManagerName,
      acceptedTerms: pymeForm.acceptedTerms,
    });

    setPymeFeedback({ ok: res.ok, text: res.message });
    setPymeLoading(false);
  };

  const rutPymeValid = pymeForm.rutEmpresa.length >= 9 && isValidChileanRut(pymeForm.rutEmpresa);
  const rutRepValid = pymeForm.legalRepRut.length >= 9 && isValidChileanRut(pymeForm.legalRepRut);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative my-6 w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0">
              {view === 'two_factor' ? (
                <Fingerprint className="h-6 w-6" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                {view === 'login' && 'Acceso Seguro NexoPyME'}
                {view === 'two_factor' && 'Verificación en Dos Pasos (2FA)'}
                {view === 'register' && 'Registro y Admisión Fidedigna'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {view === 'login' && 'PBKDF2 SHA-256 · Doble Factor 2FA · Firma de Sesión HMAC'}
                {view === 'two_factor' && 'Paso 2 de 2 · Confirma el código temporal de 6 dígitos'}
                {view === 'register' && 'Las nuevas PyMEs pasan por auditoría SII antes de activarse'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* =========================================================
            VISTA 1: LOGIN UNIFICADO CON DETECCIÓN DE ROL
           ========================================================= */}
        {view === 'login' && (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    required
                    autoFocus
                    placeholder="tu@correo.cl"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-10 pr-3 py-2.5 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Contraseña
                  </label>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Anti-Fuerza Bruta + HMAC
                  </span>
                </div>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-10 pr-10 py-2.5 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-3 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginFeedback && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl p-3.5 text-xs font-semibold animate-in fade-in ${
                    loginFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {loginFeedback.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{loginFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
              >
                <span>{loginLoading ? 'Verificando PBKDF2...' : 'Continuar de Forma Segura'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Cuentas de Prueba */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3.5 border border-slate-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider cursor-pointer"
              >
                <span>Cuentas verificadas de prueba (1 clic)</span>
                <span className="text-indigo-600 dark:text-indigo-400 lowercase font-semibold">
                  {showDemoAccounts ? 'ocultar' : 'mostrar'}
                </span>
              </button>

              {showDemoAccounts && (
                <div className="grid gap-1.5 sm:grid-cols-2 mt-2.5">
                  {DEMO_CREDENTIALS.map((cred) => (
                    <button
                      key={cred.email}
                      type="button"
                      onClick={() => handleQuickDemoLogin(cred.email, cred.password)}
                      className="flex flex-col text-left rounded-xl bg-white dark:bg-slate-800 p-2.5 text-xs border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span className="font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                          {cred.label}
                        </span>
                        <span className="shrink-0 rounded-md bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 text-[9px] font-bold text-slate-600 dark:text-slate-300">
                          {cred.badge}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {cred.email}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">¿No tienes cuenta o eres una PyME?</span>
              <button
                type="button"
                onClick={() => setView('register')}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Registrarse / Solicitar ingreso PyME</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================
            VISTA 2: SEGUNDO FACTOR DE AUTENTICACIÓN (2FA - 6 DÍGITOS)
           ========================================================= */}
        {view === 'two_factor' && (
          <form onSubmit={handleVerifyOtpSubmit} className="mt-5 space-y-4">
            <button
              type="button"
              onClick={() => setView('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Cambiar cuenta</span>
            </button>

            {/* Simulador de Autenticador / Correo Corporativo Local */}
            {simulatedDeviceCode && (
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/50 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                    <Smartphone className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    Token 2FA Dispositivo Autorizado ({loginEmail})
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    Vigente 120s
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white dark:bg-slate-900 px-3.5 py-2.5 border border-indigo-100 dark:border-indigo-900">
                  <span className="font-mono text-xl font-black tracking-widest text-slate-900 dark:text-white">
                    {simulatedDeviceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpInput(simulatedDeviceCode)}
                    className="rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-500 transition cursor-pointer"
                  >
                    Autocompletar 2FA
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Ingresa el Código de Seguridad de 6 Dígitos
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                placeholder="000000"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center font-mono text-2xl font-black tracking-[0.4em] text-slate-900 dark:text-white py-3 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Sesión protegida con firma HMAC-SHA256
              </span>
              <button
                type="button"
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Generar nuevo código
              </button>
            </div>

            {otpFeedback && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                  otpFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                }`}
              >
                {otpFeedback.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{otpFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={otpLoading || otpInput.length !== 6}
              className="w-full rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-3 text-sm font-bold text-white shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {otpLoading ? 'Validando firma 2FA...' : 'Confirmar Identidad y Entrar'}
            </button>
          </form>
        )}

        {/* =========================================================
            VISTA 3: REGISTRO COMPRADOR O SOLICITUD KYB DE PYME
           ========================================================= */}
        {view === 'register' && (
          <div className="mt-4 space-y-4">
            <button
              type="button"
              onClick={() => setView('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a Iniciar Sesión</span>
            </button>

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1">
              <button
                type="button"
                onClick={() => {
                  setRegisterAccountType('personal');
                  setClientFeedback(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  registerAccountType === 'personal'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>Cuenta Comprador</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegisterAccountType('business');
                  setPymeFeedback(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  registerAccountType === 'business'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Solicitar Ingreso PyME</span>
              </button>
            </div>

            {/* FORMULARIO A: CUENTA COMPRADOR */}
            {registerAccountType === 'personal' && (
              <form onSubmit={handleRegisterClientSubmit} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nombre y Apellido *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Francisca Lagos"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      RUT (para Boletas SII)
                    </label>
                    <input
                      type="text"
                      placeholder="18.456.720-2"
                      value={clientRut}
                      onChange={(e) => setClientRut(formatChileanRut(e.target.value))}
                      maxLength={12}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="nombre@correo.cl"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Teléfono Contacto
                    </label>
                    <input
                      type="text"
                      placeholder="+56 9 8765 4321"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Contraseña Segura *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setClientPassword(generateSecurePassword(14));
                        setShowClientPassword(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Wand2 className="h-3 w-3" /> Generar clave fuerte
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showClientPassword ? 'text' : 'password'}
                      required
                      placeholder="Mínimo 8 caracteres, mayúscula y número"
                      value={clientPassword}
                      onChange={(e) => setClientPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-3 pr-10 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowClientPassword(!showClientPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showClientPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {clientPassword && (
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${clientStrength.color}`}
                        style={{ width: `${Math.max(15, (clientStrength.score / 4) * 100)}%` }}
                      />
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clientAcceptedTerms}
                    onChange={(e) => setClientAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600"
                  />
                  <span>
                    Acepto los{' '}
                    <button
                      type="button"
                      onClick={() => openLegalModal('terms')}
                      className="font-bold text-indigo-600 dark:text-indigo-400 underline"
                    >
                      Términos y Condiciones
                    </button>{' '}
                    y la{' '}
                    <button
                      type="button"
                      onClick={() => openLegalModal('privacy')}
                      className="font-bold text-indigo-600 dark:text-indigo-400 underline"
                    >
                      Ley N° 19.628 de Privacidad
                    </button>
                    .
                  </span>
                </label>

                {clientFeedback && (
                  <div
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                      clientFeedback.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    <span>{clientFeedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={clientLoading}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 py-3 text-xs font-bold text-white shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {clientLoading ? 'Creando cuenta...' : 'Crear Cuenta e Ingresar'}
                </button>
              </form>
            )}

            {/* FORMULARIO B: SOLICITUD DE ADMISIÓN PYME FIDEDIGNA (KYB) */}
            {registerAccountType === 'business' && (
              <form onSubmit={handleRegisterPymeSubmit} className="space-y-3.5">
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3 text-amber-950 dark:text-amber-200 text-xs flex items-start gap-2.5 border border-amber-200 dark:border-amber-800/70">
                  <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Validación Anti-Fraude (KYB):</strong> Toda solicitud es revisada por
                    Administración Global verificando RUT Empresa, Representante Legal y Carpeta SII
                    antes de aparecer en el carrusel público.
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nombre Comercial / Marca *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Café Austral"
                      value={pymeForm.businessName}
                      onChange={(e) => setPymeForm({ ...pymeForm, businessName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        RUT Empresa (SII) *
                      </label>
                      {pymeForm.rutEmpresa.length >= 8 && (
                        <span
                          className={`text-[10px] font-bold ${
                            rutPymeValid
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {rutPymeValid ? '✓ Módulo 11 OK' : 'RUT inválido'}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="77.412.890-5"
                      maxLength={12}
                      value={pymeForm.rutEmpresa}
                      onChange={(e) =>
                        setPymeForm({ ...pymeForm, rutEmpresa: formatChileanRut(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Razón Social Tributaria *
                  </label>
                  <div className="relative">
                    <FileCheck2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Ej: Comercializadora Café Austral SpA"
                      value={pymeForm.razonSocial}
                      onChange={(e) => setPymeForm({ ...pymeForm, razonSocial: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Campos de Respaldo Fidedigno KYB */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        RUT Representante Legal *
                      </label>
                      {pymeForm.legalRepRut.length >= 8 && (
                        <span
                          className={`text-[10px] font-bold ${
                            rutRepValid
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {rutRepValid ? '✓ Válido' : 'Inválido'}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      placeholder="15.234.560-7"
                      value={pymeForm.legalRepRut}
                      onChange={(e) =>
                        setPymeForm({ ...pymeForm, legalRepRut: formatChileanRut(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm font-mono"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Folio Carpeta Tributaria SII *
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPymeForm({
                            ...pymeForm,
                            siiFolderCode: `SII-CT-2026-${Math.floor(100000 + Math.random() * 900000)}`,
                          })
                        }
                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Ejemplo SII
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="SII-CT-2026-884120"
                      value={pymeForm.siiFolderCode}
                      onChange={(e) => setPymeForm({ ...pymeForm, siiFolderCode: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Giro / Rubro Comercial *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Venta de alimentos y café"
                      value={pymeForm.rubro}
                      onChange={(e) =>
                        setPymeForm({
                          ...pymeForm,
                          rubro: e.target.value,
                          giroComercial: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ciudad y Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        required
                        value={pymeForm.city}
                        onChange={(e) => setPymeForm({ ...pymeForm, city: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                      />
                      <div className="flex gap-1 shrink-0">
                        {BRAND_COLORS.slice(0, 4).map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setPymeForm({ ...pymeForm, accentColor: hex })}
                            className={`h-6 w-6 rounded-full border-2 transition cursor-pointer ${
                              pymeForm.accentColor === hex
                                ? 'border-slate-900 dark:border-white scale-110'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Dirección Sede Verificable *
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Av. Principal 450"
                        value={pymeForm.address}
                        onChange={(e) => setPymeForm({ ...pymeForm, address: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nombre Representante Legal *
                    </label>
                    <div className="relative">
                      <UserCheck className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Rodrigo Morales"
                        value={pymeForm.branchManagerName}
                        onChange={(e) =>
                          setPymeForm({ ...pymeForm, branchManagerName: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Correo Corporativo *
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder="contacto@empresa.cl"
                        value={pymeForm.adminEmail}
                        onChange={(e) => setPymeForm({ ...pymeForm, adminEmail: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Teléfono Verificación *
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="+56 9 1234 5678"
                        value={pymeForm.branchManagerPhone}
                        onChange={(e) =>
                          setPymeForm({ ...pymeForm, branchManagerPhone: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-9 pr-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Contraseña Admin *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const pwd = generateSecurePassword(14);
                          setPymeForm({
                            ...pymeForm,
                            adminPassword: pwd,
                            adminPasswordConfirm: pwd,
                          });
                          setShowPymePassword(true);
                        }}
                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Generar
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPymePassword ? 'text' : 'password'}
                        required
                        placeholder="Mín. 8 caracteres"
                        value={pymeForm.adminPassword}
                        onChange={(e) => setPymeForm({ ...pymeForm, adminPassword: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-3 pr-9 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPymePassword(!showPymePassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPymePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Confirmar Contraseña *
                    </label>
                    <input
                      type={showPymePassword ? 'text' : 'password'}
                      required
                      placeholder="Repetir contraseña"
                      value={pymeForm.adminPasswordConfirm}
                      onChange={(e) =>
                        setPymeForm({ ...pymeForm, adminPasswordConfirm: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {pymeForm.adminPassword && (
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${pymeStrength.color}`}
                      style={{ width: `${Math.max(15, (pymeStrength.score / 4) * 100)}%` }}
                    />
                  </div>
                )}

                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pymeForm.acceptedTerms}
                    onChange={(e) => setPymeForm({ ...pymeForm, acceptedTerms: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600"
                  />
                  <span>
                    Declaro bajo fe de juramento que el RUT, Carpeta Tributaria SII y domicilio son
                    fidedignos, aceptando auditoría previa y cumplimiento de la Ley N° 19.496.
                  </span>
                </label>

                {pymeFeedback && (
                  <div
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                      pymeFeedback.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    {pymeFeedback.ok ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{pymeFeedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={pymeLoading}
                  className="w-full rounded-xl bg-slate-900 dark:bg-indigo-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition disabled:opacity-50 cursor-pointer"
                >
                  {pymeLoading
                    ? 'Cifrando expediente y enviando a auditoría...'
                    : 'Enviar Solicitud de Admisión a Super Admin'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
