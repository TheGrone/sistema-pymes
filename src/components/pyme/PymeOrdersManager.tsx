import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  ReceiptText,
  Scale,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { CustomerOrder, LegalClaim } from '../../types/erp';
import { formatCLP } from '../../utils/formatters';

export const PymeOrdersManager: React.FC = () => {
  const { pymeOrders, pymeClaims, updateOrderStatus, updateClaimStatus } = useTenant();

  const salesSummary = useMemo(() => {
    const gross = pymeOrders.reduce((acc, o) => acc + o.totalAmount, 0);
    const net = pymeOrders.reduce((acc, o) => acc + o.netAmount, 0);
    const iva = pymeOrders.reduce((acc, o) => acc + o.ivaAmount, 0);
    return { gross, net, iva, count: pymeOrders.length };
  }, [pymeOrders]);

  return (
    <div className="space-y-6">
      {/* KPIs Tributarios y Comerciales */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Ventas Totales Brutas
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {formatCLP(salesSummary.gross)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {salesSummary.count} documento(s) DTE emitidos
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Ingreso Neto Comercial
            </span>
            <ReceiptText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {formatCLP(salesSummary.net)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Descontando débito fiscal IVA</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Débito Fiscal IVA (19% SII)
            </span>
            <FileCheck2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {formatCLP(salesSummary.iva)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Para declaración mensual F29</p>
        </div>
      </div>

      {/* Listado de Ventas y DTE */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Pedidos Recibidos y Documentos Tributarios
        </h3>

        {pymeOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <ShoppingBag className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-300">
              Aún no se registran ventas en esta empresa
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {pymeOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/70 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        {order.taxDocumentType} · {order.folioSii}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {order.createdAt}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                      {order.customerName}{' '}
                      <span className="font-normal text-xs text-slate-500">
                        ({order.customerEmail})
                      </span>
                    </p>
                    {order.taxDocumentType === 'FACTURA' && (
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                        Receptor Factura: {order.buyerRazonSocial} · RUT {order.buyerRut} · Giro:{' '}
                        {order.buyerGiro}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as CustomerOrder['status'])
                      }
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                    >
                      <option value="CONFIRMADO">CONFIRMADO</option>
                      <option value="EN_PREPARACION">EN PREPARACIÓN</option>
                      <option value="ENTREGADO">ENTREGADO</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-600 dark:text-slate-300">
                    {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(' · ')}
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 mr-3">
                      Neto {formatCLP(order.netAmount)} + IVA {formatCLP(order.ivaAmount)}
                    </span>
                    <strong className="text-sm font-black text-slate-900 dark:text-white">
                      {formatCLP(order.totalAmount)}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Solicitudes de Garantía Legal / Libro Postventa */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-amber-500" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Solicitudes de Garantía Legal / Postventa ({pymeClaims.length})
          </h3>
        </div>

        {pymeClaims.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sin reclamos ni solicitudes pendientes. Cumplimiento SERNAC al día.
          </p>
        ) : (
          <div className="grid gap-3">
            {pymeClaims.map((cl) => (
              <div
                key={cl.id}
                className="rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-4 text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">
                      {cl.ticketCode} · {cl.type}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {cl.customerName} ({cl.customerEmail})
                    </p>
                  </div>
                  <select
                    value={cl.status}
                    onChange={(e) =>
                      updateClaimStatus(cl.id, e.target.value as LegalClaim['status'])
                    }
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-bold dark:text-white"
                  >
                    <option value="RECIBIDO">RECIBIDO</option>
                    <option value="EN_GESTION">EN GESTIÓN</option>
                    <option value="RESUELTO">RESUELTO</option>
                  </select>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{cl.detail}</p>
                {cl.status === 'RESUELTO' && (
                  <p className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Caso cerrado conforme a normativa
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
