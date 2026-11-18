import React, { useState } from 'react';
import { Banknote, CreditCard, Landmark, Link2, Plus } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { PaymentMethod } from '../../types/erp';

export const PaymentSettings: React.FC = () => {
  const { pymePayments, savePaymentMethod, togglePaymentEnabled } = useTenant();
  const [name, setName] = useState('');
  const [type, setType] = useState<PaymentMethod['type']>('TRANSFERENCIA');
  const [instructions, setInstructions] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    savePaymentMethod({
      name: name.trim(),
      type,
      instructions: instructions.trim() || 'Coordinar comprobante al confirmar pedido.',
      enabled: true,
    });
    setName('');
    setInstructions('');
  };

  const renderIcon = (pmType: PaymentMethod['type']) => {
    switch (pmType) {
      case 'TRANSFERENCIA':
        return <Landmark className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />;
      case 'TARJETA':
        return <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case 'LINK_PAGO':
        return <Link2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />;
      default:
        return <Banknote className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Lista de métodos configurados */}
      <div className="space-y-3 lg:col-span-2">
        {pymePayments.map((pm) => (
          <div
            key={pm.id}
            className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 rounded-2xl bg-slate-100 p-2.5 dark:bg-slate-800">{renderIcon(pm.type)}</div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{pm.name}</h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {pm.type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{pm.instructions}</p>
              </div>
            </div>

            <button
              onClick={() => togglePaymentEnabled(pm.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                pm.enabled
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {pm.enabled ? 'Activo' : 'Desactivado'}
            </button>
          </div>
        ))}
      </div>

      {/* Formulario agregar medio de pago */}
      <form
        onSubmit={handleAdd}
        className="h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Agregar Medio de Pago</h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Tipo</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PaymentMethod['type'])}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="TRANSFERENCIA">Transferencia Bancaria</option>
            <option value="TARJETA">Webpay / Tarjeta Débito-Crédito</option>
            <option value="LINK_PAGO">Mercado Pago / Link de Pago</option>
            <option value="EFECTIVO">Efectivo / Contra Entrega</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nombre visible</label>
          <input
            required
            type="text"
            placeholder="Ej: Transferencia Banco Santander"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Datos bancarios o instrucciones
          </label>
          <textarea
            rows={3}
            placeholder="Número de cuenta, RUT, correo de confirmación..."
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition"
        >
          <Plus className="h-4 w-4" />
          Guardar Método de Pago
        </button>
      </form>
    </div>
  );
};
