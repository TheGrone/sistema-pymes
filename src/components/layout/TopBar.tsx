import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  FileText,
  Fingerprint,
  Globe,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Star,
  Sun,
  User,
  X,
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
    favoritePymeIds,
    toggleFavoritePyme,
    pymeDirectoryStats,
    toggleCurrentUserTwoFactor,
    logout,
    resetDemo,
    theme,
    toggleTheme,
    openLegalModal,
    clientOrders,
  } = useTenant();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  // Estado del Buscador Rápido de PyMEs en Cabecera (sin <select> nativo)
  const [searchOpen, setSearchOpen] = useState(false);
  const [pymeQuery, setPymeQuery] = useState('');
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);

  const activePymes = useMemo(() => pymes.filter((p) => p.active), [pymes]);

  const matchingPymes = useMemo(() => {
    const q = pymeQuery.trim().toLowerCase();
    const list = activePymes.filter((p) => {
      if (!q) return true;
      return (
        p.businessName.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.rubro.toLowerCase().includes(q)
      );
    });
    // Mostrar primero las favoritas del comprador
    return [...list].sort(
      (a, b) => Number(favoritePymeIds.includes(b.id)) - Number(favoritePymeIds.includes(a.id))
    );
  }, [activePymes, pymeQuery, favoritePymeIds]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      {/* Cinta Superior de Confianza Comercial y Cumplimiento Normativo */}
      <div className="bg-slate-900 text-slate-200 dark:bg-slate-950 border-b border-slate-800 text-[11px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-1.5 sm:px-6">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              Comercio Formal Verificado SII
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">Precios finales con IVA (19%) incluido</span>
            <span className="hidden md:inline text-slate-600">•</span>
            <span className="hidden md:inline text-slate-300">
              Garantía Legal 6 Meses (Ley N° 21.398)
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              onClick={() => openLegalModal('consumer_rights')}
              className="hover:text-white transition underline-offset-2 hover:underline cursor-pointer"
            >
              Derechos del Consumidor
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => openLegalModal('claims')}
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold transition cursor-pointer"
            >
              <Scale className="h-3 w-3" />
              Libro Postventa / SERNAC
            </button>
          </div>
        </div>
      </div>

      {/* Barra Principal Adhesiva */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl transition-colors duration-200 dark:border-slate-800/80 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
          {/* Identidad Visual con Logo y RUT Verificado */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            {role === 'SUPER_ADMIN' ? (
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-slate-900 to-indigo-950 text-white shadow-sm dark:border dark:border-slate-700">
                <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
              </div>
            ) : (
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs dark:border-slate-700 dark:bg-slate-800">
                {currentPyme.logoUrl ? (
                  <img
                    src={currentPyme.logoUrl}
                    alt={`Logotipo oficial de ${currentPyme.businessName}`}
                    width={44}
                    height={44}
                    decoding="async"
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
                <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate sm:text-base tracking-tight">
                  {role === 'SUPER_ADMIN' ? 'NexoPyME Consola Global' : currentPyme.businessName}
                </span>

                {role !== 'SUPER_ADMIN' && (
                  <span
                    title={`Razón Social: ${currentPyme.razonSocial} · RUT: ${currentPyme.rutEmpresa}`}
                    className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                  >
                    <BadgeCheck className="h-3 w-3" />
                    RUT {currentPyme.rutEmpresa}
                  </span>
                )}

                {role === 'PYME_ADMIN' && (
                  <span
                    className="hidden sm:inline-block rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: currentPyme.accentColor }}
                  >
                    Gestión Privada
                  </span>
                )}
              </div>

              <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {role === 'SUPER_ADMIN' ? (
                  <span className="truncate">Supervisión multi-tenant y cumplimiento normativo</span>
                ) : (
                  <>
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                    <span>{currentPyme.city}</span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="truncate max-w-36 sm:max-w-60">{currentPyme.rubro}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Controles Derechos: Buscador Rápido de PyMEs (en lugar de <select>) + Sesión */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* BUSCADOR RÁPIDO CON POPOVER VISUAL PARA IR A SU PYME FAVORITA */}
            {(role === 'PUBLIC_STORE' || role === 'CLIENT_USER') &&
              currentUser?.role !== 'PYME_ADMIN' &&
              activePymes.length > 1 && (
                <div ref={searchWrapperRef} className="relative hidden md:block">
                  <div
                    onClick={() => setSearchOpen(true)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-1.5 text-xs transition focus-within:border-indigo-500 focus-within:bg-white dark:border-slate-800 dark:bg-slate-800/80 dark:focus-within:border-indigo-400 w-56 lg:w-64"
                  >
                    <Search
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: currentPyme.accentColor }}
                    />
                    <input
                      type="text"
                      placeholder="Ir a mi PyME favorita..."
                      value={pymeQuery}
                      onFocus={() => setSearchOpen(true)}
                      onChange={(e) => {
                        setPymeQuery(e.target.value);
                        setSearchOpen(true);
                      }}
                      className="w-full bg-transparent font-medium text-slate-800 placeholder-slate-400 outline-none dark:text-white dark:placeholder-slate-400"
                    />
                    {pymeQuery ? (
                      <button
                        type="button"
                        onClick={() => setPymeQuery('')}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 shrink-0 opacity-80" />
                    )}
                  </div>

                  {/* Popover Flotante de Resultados y Favoritas */}
                  {searchOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-2.5 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <span>Directorio Rápido de PyMEs</span>
                        <span>{matchingPymes.length} encontradas</span>
                      </div>

                      <div className="max-h-72 overflow-y-auto space-y-1">
                        {matchingPymes.length === 0 ? (
                          <p className="py-4 text-center text-xs text-slate-400">
                            Sin coincidencias para "{pymeQuery}"
                          </p>
                        ) : (
                          matchingPymes.map((p) => {
                            const isFav = favoritePymeIds.includes(p.id);
                            const isCurrent = p.id === currentPyme.id;
                            const stat = pymeDirectoryStats[p.id];

                            return (
                              <div
                                key={p.id}
                                onClick={() => {
                                  selectStorePyme(p.id);
                                  setSearchOpen(false);
                                  setPymeQuery('');
                                }}
                                className={`flex items-center justify-between gap-2.5 rounded-xl p-2 cursor-pointer transition ${
                                  isCurrent
                                    ? 'bg-indigo-50 dark:bg-indigo-950/60'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/80'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="h-9 w-9 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                                    {p.logoUrl ? (
                                      <img
                                        src={p.logoUrl}
                                        alt={p.businessName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <div
                                        className="flex h-full w-full items-center justify-center text-xs font-bold text-white"
                                        style={{ backgroundColor: p.accentColor }}
                                      >
                                        {p.businessName.slice(0, 2).toUpperCase()}
                                      </div>
                                    )}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                      {p.businessName}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                                      <span>{p.city}</span>
                                      <span>•</span>
                                      <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400 inline" />
                                      <span>{stat?.avgRating ?? 5.0}</span>
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFavoritePyme(p.id);
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
                                  title={isFav ? 'Quitar de favoritas' : 'Marcar como favorita'}
                                >
                                  <Heart
                                    className={`h-3.5 w-3.5 ${
                                      isFav
                                        ? 'fill-rose-500 text-rose-500'
                                        : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                  />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* Si un Admin o SuperAdmin está previsualizando la vitrina, botón rápido para volver a su panel */}
            {role === 'PUBLIC_STORE' && currentUser?.role === 'PYME_ADMIN' && (
              <button
                onClick={() => setRole('PYME_ADMIN')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 sm:py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
                style={{ backgroundColor: currentPyme.accentColor }}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Volver a mi Panel</span>
              </button>
            )}

            {role === 'PUBLIC_STORE' && currentUser?.role === 'SUPER_ADMIN' && (
              <button
                onClick={() => setRole('SUPER_ADMIN')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 sm:py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Consola Global</span>
              </button>
            )}

            {/* 1. VISITANTE NO AUTENTICADO: UN ÚNICO BOTÓN LIMPIO DE INICIAR SESIÓN CON EL COLOR DE LA PYME */}
            {!currentUser && (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${currentPyme.accentColor}, ${currentPyme.secondaryColor || currentPyme.accentColor})`,
                }}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Iniciar Sesión</span>
              </button>
            )}

            {/* 2. SESIÓN ACTIVA DE COMPRADOR */}
            {currentUser && role === 'CLIENT_USER' && (
              <>
                <button
                  onClick={() => setOrdersModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 sm:py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Mis Compras & Boletas</span>
                  <span className="sm:hidden">Boletas</span>
                  {clientOrders.length > 0 && (
                    <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {clientOrders.length}
                    </span>
                  )}
                </button>

                <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-indigo-500" />
                  <span>{currentUser.name.split(' ')[0]}</span>
                </div>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60 cursor-pointer"
                  title="Cerrar sesión"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            )}

            {/* 3. SESIÓN ACTIVA DE ADMINISTRADOR PYME */}
            {currentUser && role === 'PYME_ADMIN' && (
              <>
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Previsualizar cómo ven los clientes tu tienda"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Ver mi Tienda</span>
                  <span className="sm:hidden">Tienda</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60 cursor-pointer"
                  title="Cerrar sesión de empresa"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
              </>
            )}

            {/* 4. SESIÓN ACTIVA DE SUPER ADMIN */}
            {currentUser && role === 'SUPER_ADMIN' && (
              <>
                <button
                  onClick={() => setRole('PUBLIC_STORE')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                  <span className="hidden sm:inline">Explorar Tiendas</span>
                </button>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-white hover:bg-slate-800 transition dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            )}

            {/* Control rápido de Segundo Factor (2FA) para cualquier sesión iniciada */}
            {currentUser && (
              <button
                onClick={toggleCurrentUserTwoFactor}
                title={
                  currentUser.twoFactorEnabled
                    ? 'Protección Doble Factor (2FA) ACTIVA · Clic para cambiar'
                    : 'Activar Protección Doble Factor (2FA)'
                }
                className={`hidden sm:inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  currentUser.twoFactorEnabled
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Fingerprint className="h-3.5 w-3.5" />
                <span>{currentUser.twoFactorEnabled ? '2FA Activo' : 'Activar 2FA'}</span>
              </button>
            )}

            {/* Toggle Modo Claro / Oscuro */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition dark:border-slate-800 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-slate-700 dark:hover:text-amber-300 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 animate-in zoom-in-75 duration-200" />
              ) : (
                <Moon className="h-4 w-4 animate-in zoom-in-75 duration-200 text-slate-600" />
              )}
            </button>

            {/* Restaurar datos demo */}
            <button
              onClick={resetDemo}
              aria-label="Restaurar datos iniciales de demostración"
              title="Restaurar catálogo y cuentas de demostración"
              className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition dark:border-slate-800 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <CustomerOrdersModal isOpen={ordersModalOpen} onClose={() => setOrdersModalOpen(false)} />
    </>
  );
};
