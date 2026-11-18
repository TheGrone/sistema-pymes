import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { evaluatePasswordStrength } from '../../utils/security';
import { DEMO_CREDENTIALS } from '../../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'login' | 'register_client' | 'register_pyme';
}

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialTab = 'login' }) => {
  const { login, registerClient, registerPyme } = useTenant();

  const [activeTab, setActiveTab] = useState<'login' | 'register_client' | 'register_pyme'>(initialTab);

  // Estados de Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Estados de Registro de Cliente
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientPassword, setClientPassword] = useState('');
  const [showClientPassword, setShowClientPassword] = useState(false);
  const [clientLoading, setClientLoading] = useState(false);
  const [clientFeedback, setClientFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Estados de Registro de PyME
  const [pymeForm, setPymeForm] = useState({
    businessName: '',
    rubro: '',
    city: 'Santiago',
    accentColor: BRAND_COLORS[0],
    address: '',
    branchManagerName: '',
    branchManagerRole: 'Jefe de Sede y Ventas',
    branchManagerPhone: '+56 9 ',
    branchManagerEmail: '',
    branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
    adminEmail: '',
    adminPassword: '',
    adminPasswordConfirm: '',
    adminName: '',
  });
  const [showPymePassword, setShowPymePassword] = useState(false);
  const [pymeLoading, setPymeLoading] = useState(false);
  const [pymeFeedback, setPymeFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const clientStrength = evaluatePasswordStrength(clientPassword);
  const pymeStrength = evaluatePasswordStrength(pymeForm.adminPassword);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginFeedback(null);

    const res = await login(loginEmail, loginPassword);
    setLoginFeedback({ ok: res.ok, text: res.message });
    setLoginLoading(false);

    if (res.ok) {
      setTimeout(() => {
        onClose();
        setLoginEmail('');
        setLoginPassword('');
        setLoginFeedback(null);
      }, 700);
    }
  };

  const handleRegisterClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientLoading(true);
    setClientFeedback(null);

    const res = await registerClient({
      name: clientName,
      email: clientEmail,
      phone: clientPhone,
      password: clientPassword,
    });

    setClientFeedback({ ok: res.ok, text: res.message });
    setClientLoading(false);

    if (res.ok) {
      setTimeout(() => {
        onClose();
        setClientName('');
        setClientEmail('');
        setClientPhone('');
        setClientPassword('');
        setClientFeedback(null);
      }, 700);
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
    });

    setPymeFeedback({ ok: res.ok, text: res.message });
    setPymeLoading(false);

    if (res.ok) {
      setTimeout(() => {
        onClose();
        setPymeFeedback(null);
      }, 700);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative my-6 w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Cabecera y botón cerrar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Seguridad & Acceso a NexoPyME
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Plataforma con contraseñas criptográficas PBKDF2 y protección activa
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pestañas de Navegación del Modal */}
        <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1 mt-4">
          <button
            onClick={() => {
              setActiveTab('login');
              setLoginFeedback(null);
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'login'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Iniciar Sesión</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('register_client');
              setClientFeedback(null);
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'register_client'
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Soy Cliente</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('register_pyme');
              setPymeFeedback(null);
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'register_pyme'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Crear mi Empresa</span>
          </button>
        </div>

        {/* 1. TAB: INICIAR SESIÓN */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Correo Electrónico (PyME, Cliente o Admin)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="ej: contacto@puertovalpo.cl o cliente@ejemplo.cl"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2.5 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-10 py-2.5 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-3 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Accesos rápidos Demo de 1-Clic */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3 border border-slate-200/80 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                Accesos demo con contraseñas seguras preconfiguradas:
              </span>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {DEMO_CREDENTIALS.map((cred) => (
                  <button
                    key={cred.email}
                    type="button"
                    onClick={() => {
                      setLoginEmail(cred.email);
                      setLoginPassword(cred.password);
                    }}
                    className="flex flex-col text-left rounded-xl bg-white dark:bg-slate-800 p-2 text-xs border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 transition"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200">{cred.label}</span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">{cred.email}</span>
                  </button>
                ))}
              </div>
            </div>

            {loginFeedback && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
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
              className="w-full rounded-xl bg-slate-900 dark:bg-indigo-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition disabled:opacity-50"
            >
              {loginLoading ? 'Verificando con PBKDF2...' : 'Iniciar Sesión'}
            </button>
          </form>
        )}

        {/* 2. TAB: REGISTRO DE USUARIO CLIENTE */}
        {activeTab === 'register_client' && (
          <form onSubmit={handleRegisterClientSubmit} className="mt-5 space-y-4">
            <div className="rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/50 p-3 text-xs text-indigo-900 dark:text-indigo-200 border border-indigo-100 dark:border-indigo-800">
              <span className="font-bold block mb-0.5">Acceso exclusivo a vista de cliente:</span>
              Podrás comprar en cualquier PyME, guardar tu historial de pedidos y dejar opiniones verificadas.
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre Completo</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Francisca Lagos"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Teléfono / WhatsApp</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder="+56 9 8765 4321"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Correo Electrónico</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="francisca@correo.cl"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contraseña Criptográfica
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type={showClientPassword ? 'text' : 'password'}
                  required
                  placeholder="Mínimo 8 caracteres"
                  value={clientPassword}
                  onChange={(e) => setClientPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-10 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowClientPassword(!showClientPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showClientPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Indicador de Fortaleza de Contraseña */}
              {clientPassword && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Fortaleza: {clientStrength.label}</span>
                    <span className="text-slate-400 dark:text-slate-500">PBKDF2 SHA-256</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${clientStrength.color}`}
                      style={{ width: `${Math.max(15, (clientStrength.score / 4) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {clientFeedback && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                  clientFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                }`}
              >
                {clientFeedback.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{clientFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={clientLoading}
              className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {clientLoading ? 'Creando cuenta de cliente...' : 'Crear Cuenta de Cliente'}
            </button>
          </form>
        )}

        {/* 3. TAB: REGISTRO DE NUEVA EMPRESA (PYME) */}
        {activeTab === 'register_pyme' && (
          <form onSubmit={handleRegisterPymeSubmit} className="mt-5 space-y-4">
            <div className="rounded-2xl bg-slate-900 dark:bg-slate-800 p-3 text-white text-xs flex items-center gap-2 border border-transparent dark:border-slate-700">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                Crea tu propia PyME con espacio multi-tenant 100% aislado, inventario, sede y pagos.
              </span>
            </div>

            {/* Datos de la Empresa */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Información de la Empresa
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre Comercial</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: Panadería Artesanal Valparaíso"
                    value={pymeForm.businessName}
                    onChange={(e) => setPymeForm({ ...pymeForm, businessName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 px-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Rubro o Especialidad</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: Panadería y Pastelería"
                    value={pymeForm.rubro}
                    onChange={(e) => setPymeForm({ ...pymeForm, rubro: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 px-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Ciudad Base</label>
                  <input
                    type="text"
                    required
                    value={pymeForm.city}
                    onChange={(e) => setPymeForm({ ...pymeForm, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 px-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Color de Marca</label>
                  <div className="flex gap-2 mt-1">
                    {BRAND_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setPymeForm({ ...pymeForm, accentColor: hex })}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          pymeForm.accentColor === hex ? 'border-slate-900 dark:border-white scale-110 shadow-sm' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Datos de Sede y Encargado */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. Sede y Encargado de Atención
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Dirección de Sede</label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Calle Esmeralda 450"
                      value={pymeForm.address}
                      onChange={(e) => setPymeForm({ ...pymeForm, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre Encargado(a)</label>
                  <div className="relative">
                    <UserCheck className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Rodrigo Morales"
                      value={pymeForm.branchManagerName}
                      onChange={(e) => setPymeForm({ ...pymeForm, branchManagerName: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Teléfono / WhatsApp Sede</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="+56 9 1234 5678"
                    value={pymeForm.branchManagerPhone}
                    onChange={(e) => setPymeForm({ ...pymeForm, branchManagerPhone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Cuenta Administrador Privada */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                3. Credenciales de Acceso Administrador
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Correo Corporativo (Login PyME)
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="contacto@panaderiavalpo.cl"
                    value={pymeForm.adminEmail}
                    onChange={(e) => setPymeForm({ ...pymeForm, adminEmail: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contraseña de Administración
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type={showPymePassword ? 'text' : 'password'}
                      required
                      placeholder="Mínimo 8 caracteres"
                      value={pymeForm.adminPassword}
                      onChange={(e) => setPymeForm({ ...pymeForm, adminPassword: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 pl-9 pr-9 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPymePassword(!showPymePassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPymePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirmar Contraseña
                  </label>
                  <input
                    type={showPymePassword ? 'text' : 'password'}
                    required
                    placeholder="Repite la contraseña"
                    value={pymeForm.adminPasswordConfirm}
                    onChange={(e) => setPymeForm({ ...pymeForm, adminPasswordConfirm: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 px-3 py-2 text-sm focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              {pymeForm.adminPassword && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Fortaleza: {pymeStrength.label}</span>
                    <span className="text-slate-400 dark:text-slate-500">PBKDF2 SHA-256</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${pymeStrength.color}`}
                      style={{ width: `${Math.max(15, (pymeStrength.score / 4) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {pymeFeedback && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                  pymeFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                }`}
              >
                {pymeFeedback.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{pymeFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={pymeLoading}
              className="w-full rounded-xl bg-slate-900 dark:bg-indigo-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition disabled:opacity-50"
            >
              {pymeLoading ? 'Cifrando contraseña y creando PyME...' : 'Registrar Empresa y Entrar al Panel'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
