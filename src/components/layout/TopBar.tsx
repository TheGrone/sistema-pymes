import React, { useState } from 'react';
import {
  Building2,
  ChevronDown,
  Globe,
  KeyRound,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

export const TopBar: React.FC = () => {
  const {
    role,
    setRole,
    authenticatedEmail,
    pymes,
    currentPyme,
    selectStorePyme,
    loginByEmail,
    logout,
    resetDemo,
  } = useTenant();

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [loginFeedback, setLoginFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginByEmail(emailInput);
    setLoginFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTimeout(() => {
        setShowLoginModal(false);
        setLoginFeedback(null);
        setEmailInput('');
      }, 600);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          
          {/* Identidad Visual con Logo de la Empresa o Plataforma */}
          <div className="flex items-center gap-3">
            {role === 'SUPER_ADMIN' ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
                <ShieldCheck className="h-6 w-6 text-indigo-400" />
              </div>
            ) : (
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                {currentPyme.logoUrl ? (
                  <img
                    src={currentPyme.logoUrl}
                    alt={currentPyme.businessName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-bold text-white text-base"
                    style={{ backgroundColor: currentPyme.accentColor }}
                  >
                    {currentPyme.businessName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                  {role === 'SUPER_ADMIN' ? 'NexoPyME Platform' : currentPyme.businessName}
                </h1>
                
                {role === 'PYME_ADMIN' && (
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                    Administrador PyME
                  </span>
                )}

                {role === 'SUPER_ADMIN' && (
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                    Super Admin
                  </span>
                )}
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                {role === 'SUPER_ADMIN' ? (
                  <span>Gestión global aislada de PyMEs registradas</span>
                ) : (
                  <>
                    <MapPin className="h-3 w-3 text-slate-400" />
                    <span>{currentPyme.city}</span>
                    <span className="text-slate-300">•</span>
                    <span>{currentPyme.rubro}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Menú y Acciones según Nivel de Privacidad */}
          <div className="flex items-center gap-2.5">
            
            {/* VISTA CLIENTE / PÚBLICA */}
            {role === 'PUBLIC_STORE' && (
              <>
                {/* Selector de tienda para clientes que exploran comercios */}
                <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                  <Store className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-slate-500 font-medium">Tienda:</span>
                  <select
                    value={currentPyme.id}
                    onChange={(e) => selectStorePyme(e.target.value)}
                    className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    {pymes
                      .filter((p) => p.active)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.businessName} ({p.city})
                        </option>
                      ))}
                  </select>
                </div>

                <button
                  onClick={() => setShowLoginModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Acceso Empresas</span>
                </button>
              </>
            )}

            {/* VISTA ADMINISTRADOR DE PYME (PRIVACIDAD ESTRICTA) */}
            {role === 'PYME_ADMIN' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
                  title="Ver cómo los clientes ven tu tienda"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Ver mi Vitrina Pública</span>
                </button>

                <div className="hidden md:flex items-center px-2 py-1 rounded-lg bg-slate-100 font-mono text-xs text-slate-600">
                  {authenticatedEmail}
                </div>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                  title="Cerrar sesión de mi empresa"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            )}

            {/* VISTA SUPER ADMIN */}
            {role === 'SUPER_ADMIN' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
                >
                  <Globe className="h-3.5 w-3.5 text-slate-600" />
                  <span>Ver Vitrinas Públicas</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Salir</span>
                </button>
              </div>
            )}

            {/* Botón de restauración demo */}
            <button
              onClick={resetDemo}
              title="Restaurar datos demo iniciales"
              className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Modal de Acceso Privado para Administradores de PyME y Super Admin */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Portal de Acceso Privado</h2>
                  <p className="text-xs text-slate-500">Ingreso exclusivo para empresas registradas</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowLoginModal(false);
                  setLoginFeedback(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEmailLogin} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo Corporativo Registrado
                </label>
                <input
                  type="email"
                  required
                  placeholder="ej: contacto@puertovalpo.cl"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Cada PyME accede a su espacio aislado sin visibilidad de las demás empresas.
                </p>
              </div>

              {/* Accesos rápidos de prueba */}
              <div className="rounded-2xl bg-slate-50 p-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Cuentas de demostración disponibles:
                </span>
                <div className="flex flex-col gap-1.5">
                  {pymes.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setEmailInput(p.ownerEmail)}
                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition text-left"
                    >
                      <span className="font-semibold text-slate-900">{p.businessName}</span>
                      <span className="font-mono text-[11px] text-slate-500">{p.ownerEmail}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setEmailInput('admin@plataforma.cl')}
                    className="flex items-center justify-between rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition text-left"
                  >
                    <span className="font-semibold">Super Admin Global</span>
                    <span className="font-mono text-[11px] text-slate-300">admin@plataforma.cl</span>
                  </button>
                </div>
              </div>

              {loginFeedback && (
                <div
                  className={`rounded-xl p-3 text-xs font-semibold ${
                    loginFeedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {loginFeedback.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false);
                    setLoginFeedback(null);
                  }}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm"
                >
                  Entrar a mi Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
