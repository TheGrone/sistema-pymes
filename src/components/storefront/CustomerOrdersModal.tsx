import React from 'react';
import { CheckCircle2, Clock, FileCheck2, ReceiptText, Scale, ShoppingBag, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatCLP } from '../../utils/formatters';

interface CustomerOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({ isOpen, onClose }) => {
  const { clientOrders, currentUser, openLegalModal } = useTenant();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="my-6 w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <ReceiptText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Mis Compras & Documentos Tributarios (SII)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser?.name} · {currentUser?.email}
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

        <div className="mt-5 space-y-4">
          {clientOrders.length === 0 ? (
            <div className="text-center py-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                Aún no registras compras emitidas
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tus boletas y facturas electrónicas aparecerán aquí automáticamente.
              </p>
            </div>
          ) : (
            clientOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-4 shadow-2xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 dark:bg-indigo-950/80 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        <FileCheck2 className="h-3 w-3" />
                        {order.taxDocumentType} · {order.folioSii}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">#{order.id}</span>
                    </div>
                    <h3 className="mt-1 font-extrabold text-slate-900 dark:text-white text-sm">
                      {order.pymeName}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        (RUT {order.pymeRut})
                      </span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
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
                        {item.quantity}x{' '}
                        <strong className="text-slate-900 dark:text-white">{item.productName}</strong>
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCLP(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-1">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Neto afecto:</span>
                    <span>{formatCLP(order.netAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>IVA (19%):</span>
                    <span>{formatCLP(order.ivaAmount)}</span>
                  </div>
                  <div className="flex justify-between font-black text-slate-900 dark:text-white pt-1 border-t border-slate-200 dark:border-slate-800">
                    <span>Total DTE ({order.paymentMethodName}):</span>
                    <span>{formatCLP(order.totalAmount)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-slate-400">Cobertura Garantía Legal 6 Meses activa</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openLegalModal('claims');
                    }}
                    className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    <Scale className="h-3 w-3" />
                    Solicitar Garantía / Retracto
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
