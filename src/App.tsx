import React, { useState } from 'react';
import { CreditCard, MapPin, Package } from 'lucide-react';
import { TopBar } from './components/layout/TopBar';
import { BranchSettings } from './components/pyme/BranchSettings';
import { InventoryManager } from './components/pyme/InventoryManager';
import { PaymentSettings } from './components/pyme/PaymentSettings';
import { PublicCatalog } from './components/storefront/PublicCatalog';
import { PlatformManager } from './components/superadmin/PlatformManager';
import { TenantProvider, useTenant } from './context/TenantContext';

const WorkspaceRouter: React.FC = () => {
  const { role } = useTenant();
  const [pymeTab, setPymeTab] = useState<'inventory' | 'branch' | 'payments'>('inventory');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <TopBar />

      <div className="flex-1">
        {role === 'SUPER_ADMIN' && <PlatformManager />}

        {role === 'PYME_ADMIN' && (
          <main className="mx-auto max-w-7xl space-y-5 px-3.5 py-4 sm:px-6 sm:py-6">
            {/* Sub-navegación interna de la PyME con scroll horizontal en móviles */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-slate-200 pb-3 dark:border-slate-800">
              <button
                onClick={() => setPymeTab('inventory')}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  pymeTab === 'inventory'
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Package className="h-4 w-4" />
                <span>Inventario de Productos</span>
              </button>

              <button
                onClick={() => setPymeTab('branch')}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  pymeTab === 'branch'
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <MapPin className="h-4 w-4" />
                <span>Sede, Logo y Encargado</span>
              </button>

              <button
                onClick={() => setPymeTab('payments')}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  pymeTab === 'payments'
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span>Métodos de Pago</span>
              </button>
            </div>

            {pymeTab === 'inventory' && <InventoryManager />}
            {pymeTab === 'branch' && <BranchSettings />}
            {pymeTab === 'payments' && <PaymentSettings />}
          </main>
        )}

        {(role === 'PUBLIC_STORE' || role === 'CLIENT_USER') && <PublicCatalog />}
      </div>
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
