import React from 'react';
import { CheckCircle2, Clock, PackageCheck, ShoppingBag, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatCLP } from '../../utils/formatters';

interface CustomerOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({ isOpen, onClose }) => {
  const { clientOrders, currentUser } = useTenant();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="my-6 w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Historial de Pedidos de {currentUser?.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{currentUser?.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {clientOrders.length === 0 ? (
            <div className="text-center py-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">Aún no tienes pedidos registrados</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Explora el catálogo de nuestras PyMEs y realiza tu primera compra.
              </p>
            </div>
          ) : (
            clientOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-4 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-2.5">
                  <div>
                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 block">
                      Código: {order.id.toUpperCase()}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{order.pymeName}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {order.createdAt}
                    </span>

                    <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between">
                      <span className="text-slate-700 dark:text-slate-300">
                        {item.quantity}x <strong className="text-slate-900 dark:text-white">{item.productName}</strong>
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCLP(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Método de pago: <strong className="text-slate-700 dark:text-slate-200">{order.paymentMethodName}</strong>
                  </span>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Total: {formatCLP(order.totalAmount)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
