import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { CreditCard, MapPin, Package, ReceiptText } from 'lucide-react';
import { LegalFooter } from './components/layout/LegalFooter';
import { TopBar } from './components/layout/TopBar';
import { PublicCatalog } from './components/storefront/PublicCatalog';
import { TenantProvider, useTenant } from './context/TenantContext';
import { slugifyText } from './utils/formatters';
import { syncDynamicSeo } from './utils/seo';
import { initActiveMonitoring, trackConversionEvent } from './utils/telemetryAndBackup';

// Code-splitting dinámico para optimizar Core Web Vitals (LCP / FCP)
const PlatformManager = lazy(() =>
  import('./components/superadmin/PlatformManager').then((m) => ({ default: m.PlatformManager }))
);
const InventoryManager = lazy(() =>
  import('./components/pyme/InventoryManager').then((m) => ({ default: m.InventoryManager }))
);
const PymeOrdersManager = lazy(() =>
  import('./components/pyme/PymeOrdersManager').then((m) => ({ default: m.PymeOrdersManager }))
);
const BranchSettings = lazy(() =>
  import('./components/pyme/BranchSettings').then((m) => ({ default: m.BranchSettings }))
);
const PaymentSettings = lazy(() =>
  import('./components/pyme/PaymentSettings').then((m) => ({ default: m.PaymentSettings }))
);
const LegalCenterModal = lazy(() =>
  import('./components/legal/LegalCenterModal').then((m) => ({ default: m.LegalCenterModal }))
);
const NotFoundPage = lazy(() =>
  import('./components/layout/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const SectionLoader: React.FC = () => (
  <div className="mx-auto max-w-7xl px-6 py-12 text-center text-xs font-semibold text-slate-400">
    Cargando módulo de forma segura...
  </div>
);

const WorkspaceRouter: React.FC = () => {
  const { role, pymes, currentPyme, selectStorePyme, pymeOrders, pymeClaims } = useTenant();
  const [pymeTab, setPymeTab] = useState<'inventory' | 'orders' | 'branch' | 'payments'>('inventory');
  const [notFoundPath, setNotFoundPath] = useState<string | null>(null);

  const pendingNotifications =
    pymeOrders.length + pymeClaims.filter((c) => c.status !== 'RESUELTO').length;
  const brandColor = currentPyme.accentColor || '#b45309';
  const secondaryColor = currentPyme.secondaryColor || brandColor;
  const bgChoice = currentPyme.defaultBgColor || '#f8fafc';

  useEffect(() => {
    initActiveMonitoring();
  }, []);

  // Validación de URLs limpias (/tienda/slug) y detección de rutas rotas (404)
  useEffect(() => {
    const evaluateCurrentPath = () => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      if (path === '/' || path === '/admin' || path === '/panel-privado') {
        setNotFoundPath(null);
        return;
      }
      if (path.startsWith('/tienda/')) {
        const slug = path.replace('/tienda/', '').trim();
        const match = pymes.find((p) => p.active && slugifyText(p.businessName) === slug);
        if (match) {
          setNotFoundPath(null);
          if (match.id !== currentPyme.id) {
            selectStorePyme(match.id);
          }
          return;
        }
      }
      // Cualquier otra ruta inválida activa la Página 404 Personalizada
      setNotFoundPath(window.location.pathname);
    };

    evaluateCurrentPath();
    window.addEventListener('popstate', evaluateCurrentPath);
    return () => window.removeEventListener('popstate', evaluateCurrentPath);
  }, [pymes]);

  // Sincronización de URL limpia, SEO dinámico (Título, Meta, Canonical, JSON-LD) y Analítica
  useEffect(() => {
    syncDynamicSeo(currentPyme, role, Boolean(notFoundPath));
    if (notFoundPath) return;

    if (role === 'SUPER_ADMIN') {
      window.history.replaceState(null, '', '/admin');
    } else if (role === 'PYME_ADMIN') {
      window.history.replaceState(null, '', '/panel-privado');
    } else {
      const cleanSlug = slugifyText(currentPyme.businessName);
      window.history.replaceState(null, '', `/tienda/${cleanSlug}`);
      trackConversionEvent('store_view', currentPyme.businessName, `/tienda/${cleanSlug}`);
    }
  }, [currentPyme, role, notFoundPath]);

  const handleReturnFrom404 = (targetPymeId?: string) => {
    if (targetPymeId) {
      selectStorePyme(targetPymeId);
    }
    setNotFoundPath(null);
    window.history.pushState(null, '', '/');
  };

  // Variables CSS aisladas por PyME para armonía cromática entre fondo y tarjetas
  const themeCssVars = useMemo(() => {
    if (role === 'SUPER_ADMIN') return undefined;
    return {
      '--pyme-accent': brandColor,
      '--pyme-secondary': secondaryColor,
      '--pyme-bg': bgChoice,
    } as React.CSSProperties;
  }, [role, brandColor, secondaryColor, bgChoice]);

  return (
    <div
      className={`min-h-screen text-slate-900 transition-colors duration-300 dark:text-slate-100 flex flex-col ${
        role === 'SUPER_ADMIN' ? 'bg-slate-50 dark:bg-slate-950' : 'pyme-themed'
      }`}
      style={themeCssVars}
    >
      {/* Enlace de Accesibilidad por Teclado (WCAG 2.1 AA) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Saltar al contenido principal
      </a>

      <TopBar />

      <div id="main-content" className="flex-1">
        {notFoundPath ? (
          <Suspense fallback={<SectionLoader />}>
            <NotFoundPage requestedPath={notFoundPath} onReturnHome={handleReturnFrom404} />
          </Suspense>
        ) : (
          <>
            {role === 'SUPER_ADMIN' && (
              <Suspense fallback={<SectionLoader />}>
                <PlatformManager />
              </Suspense>
            )}

            {role === 'PYME_ADMIN' && (
              <main className="mx-auto max-w-7xl space-y-5 px-3.5 py-4 sm:px-6 sm:py-6">
                {/* Sub-navegación interna privada de la PyME */}
                <nav
                  aria-label="Secciones del panel de la PyME"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-slate-200/80 pb-3 dark:border-slate-800"
                >
                  <button
                    onClick={() => setPymeTab('inventory')}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      pymeTab === 'inventory'
                        ? 'text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                    style={pymeTab === 'inventory' ? { backgroundColor: brandColor } : undefined}
                  >
                    <Package className="h-4 w-4" />
                    <span>Catálogo, Precios & Ofertas</span>
                  </button>

                  <button
                    onClick={() => setPymeTab('orders')}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      pymeTab === 'orders'
                        ? 'text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                    style={pymeTab === 'orders' ? { backgroundColor: brandColor } : undefined}
                  >
                    <ReceiptText className="h-4 w-4" />
                    <span>Ventas DTE & Garantías</span>
                    {pendingNotifications > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          pymeTab === 'orders'
                            ? 'bg-white/25 text-white'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {pendingNotifications}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setPymeTab('branch')}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      pymeTab === 'branch'
                        ? 'text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                    style={pymeTab === 'branch' ? { backgroundColor: brandColor } : undefined}
                  >
                    <MapPin className="h-4 w-4" />
                    <span>Identidad Visual, Sede y SII</span>
                  </button>

                  <button
                    onClick={() => setPymeTab('payments')}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      pymeTab === 'payments'
                        ? 'text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                    style={pymeTab === 'payments' ? { backgroundColor: brandColor } : undefined}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Medios de Pago</span>
                  </button>
                </nav>

                <Suspense fallback={<SectionLoader />}>
                  {pymeTab === 'inventory' && <InventoryManager />}
                  {pymeTab === 'orders' && <PymeOrdersManager />}
                  {pymeTab === 'branch' && <BranchSettings />}
                  {pymeTab === 'payments' && <PaymentSettings />}
                </Suspense>
              </main>
            )}

            {(role === 'PUBLIC_STORE' || role === 'CLIENT_USER') && <PublicCatalog />}
          </>
        )}
      </div>

      <LegalFooter />
      <Suspense fallback={null}>
        <LegalCenterModal />
      </Suspense>
    </div>
  );
};

export function App() {
  return (
    <TenantProvider>
      <WorkspaceRouter />
    </TenantProvider>
  );
}

export default App;
