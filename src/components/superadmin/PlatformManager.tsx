import React, { useState } from 'react';
import { ArrowUpRight, Building2, Mail, Plus, Power, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const PlatformManager: React.FC = () => {
  const { pymes, createPyme, togglePymeActive, selectPymeById, setRole } = useTenant();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    businessName: '',
    ownerEmail: '',
    rubro: '',
    city: 'Viña del Mar',
    accentColor: BRAND_COLORS[0],
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPyme(form);
    setForm({
      businessName: '',
      ownerEmail: '',
      rubro: '',
      city: 'Viña del Mar',
      accentColor: BRAND_COLORS[0],
    });
    setIsModalOpen(false);
  };

  const enterPymeWorkspace = (pymeId: string) => {
    selectPymeById(pymeId);
    setRole('PYME_ADMIN');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Subsistema de Gestión de PyMEs</h1>
          <p className="text-sm text-slate-500">
            Cada empresa opera con su propio espacio aislado, inventario, fotos y medios de pago.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Registrar Nueva PyME
        </button>
      </div>

      {/* Tarjetas de PyMEs Registradas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pymes.map((pyme) => (
          <div
            key={pyme.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: pyme.accentColor }}
                >
                  <Building2 className="h-5 w-5" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    pyme.active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {pyme.active ? 'Operativa' : 'Suspendida'}
                </span>
              </div>

              <h2 className="mt-3 text-base font-bold text-slate-900">{pyme.businessName}</h2>
              <p className="text-xs text-slate-500">
                {pyme.rubro} · {pyme.city}
              </p>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-700">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {pyme.ownerEmail}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                onClick={() => togglePymeActive(pyme.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                <Power className="h-3.5 w-3.5" />
                {pyme.active ? 'Suspender' : 'Activar'}
              </button>

              <button
                onClick={() => enterPymeWorkspace(pyme.id)}
                disabled={!pyme.active}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
              >
                Entrar al Panel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Alta de PyME */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Nueva PyME en el Sistema</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Nombre Comercial</label>
                <input
                  required
                  type="text"
                  placeholder="Ej: Panadería El Faro"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Correo Corporativo de Acceso
                </label>
                <input
                  required
                  type="email"
                  placeholder="admin@elfaro.cl"
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Rubro</label>
                  <input
                    required
                    type="text"
                    placeholder="Alimentos, Moda..."
                    value={form.rubro}
                    onChange={(e) => setForm({ ...form, rubro: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Ciudad</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Color de Marca</label>
                <div className="mt-1.5 flex gap-2">
                  {BRAND_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setForm({ ...form, accentColor: hex })}
                      className={`h-7 w-7 rounded-full border-2 ${
                        form.accentColor === hex ? 'border-slate-900 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Crear Espacio PyME
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
