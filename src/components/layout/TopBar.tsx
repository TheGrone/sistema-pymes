import React, { useState } from 'react';
import {
  Building2,
  Globe,
  KeyRound,
  LogOut,
  MapPin,
  Moon,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { AuthModal } from '../auth/AuthModal';
import { CustomerOrdersModal } from '../storefront/CustomerOrdersModal';

export const TopBar: React.FC = () => {
  const {
    role,
    setRole,
    currentUser,
    pymes,
    currentPyme,
    selectStorePyme,
    logout,
    resetDemo,
    theme,
    toggleTheme,
  } = useTenant();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register_client' | 'register_pyme'>('login');
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  const openAuth = (tab: 'login' | 'register_client' | 'register_pyme') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          
          {/* Identidad Visual con Logo de la Empresa o Plataforma */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {role === 'SUPER_ADMIN' ? (
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm dark:bg-slate-800 dark:border dark:border-slate-700">
                <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
              </div>
            ) : (
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-800">
                {currentPyme.logoUrl ? (
                  <img
                    src={currentPyme.logoUrl}
                    alt={currentPyme.businessName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-bold text-white text-sm sm:text-base"
                    style={{ backgroundColor: currentPyme.accentColor }}
                  >
                    {currentPyme.businessName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate sm:text-base">
                  {role === 'SUPER_ADMIN' ? 'NexoPyME Master' : currentPyme.businessName}
                </h1>
                
                {role === 'PYME_ADMIN' && (
                  <span className="hidden sm:inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    PyME Admin
                  </span>
                )}

                {role === 'CLIENT_USER' && (
                  <span className="hidden sm:inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                    Cliente
                  </span>
                )}

                {role === 'SUPER_ADMIN' && (
                  <span className="hidden sm:inline-block rounded-md bg-slate-900 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-white dark:bg-slate-800">
                    Super Admin
                  </span>
                )}
              </div>

              <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {role === 'SUPER_ADMIN' ? (
                  <span className="truncate">Gestión global multi-tenant</span>
                ) : (
                  <>
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                    <span>{currentPyme.city}</span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="truncate max-w-[140px] sm:max-w-[200px]">{currentPyme.rubro}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Menú y Acciones según el Rol Activo y Nivel de Privacidad */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
            {/* 1. VISTA VISITANTE / PÚBLICA */}
            {role === 'PUBLIC_STORE' && (
              <>
                {/* Selector de tienda para visitantes */}
                <div className="hidden lg:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-800/80">
                  <Store className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Tienda:</span>
                  <select
                    value={currentPyme.id}
                    onChange={(e) => selectStorePyme(e.target.value)}
                    className="bg-transparent font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                  >
                    {pymes
                      .filter((p) => p.active)
                      .map((p) => (
                        <option key={p.id} value={p.id} className="dark:bg-slate-800 dark:text-white">
                          {p.businessName} ({p.city})
                        </option>
                      ))}
                  </select>
                </div>

                <button
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Ingresar</span>
                </button>

                <button
                  onClick={() => openAuth('register_client')}
                  className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <User className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Soy Cliente</span>
                </button>

                <button
                  onClick={() => openAuth('register_pyme')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Crear mi Empresa</span>
                  <span className="sm:hidden">PyME</span>
                </button>
              </>
            )}

            {/* 2. VISTA CLIENTE AUTENTICADO (ACCESO EXCLUSIVO A VISTA CLIENTE + MIS PEDIDOS) */}
            {role === 'CLIENT_USER' && (
              <>
                <button
                  onClick={() => setOrdersModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <PackageCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Mis Pedidos</span>
                </button>

                <button
                  onClick={() => openAuth('register_pyme')}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                  title="¿Tienes un negocio? Crea tu propia PyME en NexoPyME"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Crear Empresa</span>
                </button>

                <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                  <span>{currentUser?.name.split(' ')[0]}</span>
                </div>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                  title="Cerrar sesión de cliente"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
              </>
            )}

            {/* 3. VISTA ADMINISTRADOR DE PYME (MÁXIMA PRIVACIDAD AISLADA) */}
            {role === 'PYME_ADMIN' && (
              <>
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  title="Ver cómo los clientes ven tu tienda"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Ver mi Vitrina</span>
                  <span className="sm:hidden">Vitrina</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                  title="Cerrar sesión de mi empresa"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
              </>
            )}

            {/* 4. VISTA SUPER ADMIN */}
            {role === 'SUPER_ADMIN' && (
              <>
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Globe className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                  <span className="hidden sm:inline">Ver Vitrinas</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-white hover:bg-slate-800 transition dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            )}

            {/* BOTÓN TOGGLE MODO OSCURO / MODO CLARO */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition dark:border-slate-800 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-slate-700 dark:hover:text-amber-300"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 animate-in zoom-in-75 duration-200" />
              ) : (
                <Moon className="h-4 w-4 animate-in zoom-in-75 duration-200 text-slate-600" />
              )}
            </button>

            {/* Botón de restauración demo */}
            <button
              onClick={resetDemo}
              title="Restaurar datos demo iniciales"
              className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition dark:border-slate-800 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Modal Criptográfico de Autenticación y Registro */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
      />

      {/* Modal de Historial de Pedidos del Cliente */}
      <CustomerOrdersModal
        isOpen={ordersModalOpen}
        onClose={() => setOrdersModalOpen(false)}
      />
    </>
  );
};
