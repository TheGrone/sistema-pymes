import React, { useState } from 'react';
import { CreditCard, Package } from 'lucide-react';
import { TopBar } from './components/layout/TopBar';
import { InventoryManager } from './components/pyme/InventoryManager';
import { PaymentSettings } from './components/pyme/PaymentSettings';
import { PublicCatalog } from './components/storefront/PublicCatalog';
import { PlatformManager } from './components/superadmin/PlatformManager';
import { TenantProvider, useTenant } from './context/TenantContext';

const WorkspaceRouter: React.FC = () => {
  const { role } = useTenant();
  const [pymeTab, setPymeTab] = useState<'inventory' | 'payments'>('inventory');

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />

      {role === 'SUPER_ADMIN' && <PlatformManager />}

      {role === 'PYME_ADMIN' && (
        <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
          {/* Sub-navegación interna de la PyME */}
          <div className="flex gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setPymeTab('inventory')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                pymeTab === 'inventory'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Package className="h-4 w-4" />
              Inventario y Categorías
            </button>

            <button
              onClick={() => setPymeTab('payments')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                pymeTab === 'payments'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="h-4 w-4" />
              Métodos de Pago
            </button>
          </div>

          {pymeTab === 'inventory' ? <InventoryManager /> : <PaymentSettings />}
        </main>
      )}

      {role === 'PUBLIC_STORE' && <PublicCatalog />}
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
