import React, { useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  KeyRound,
  Mail,
  MapPin,
  Plus,
  Power,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const PlatformManager: React.FC = () => {
  const { pymes, createPyme, togglePymeActive, selectPymeById, setRole } = useTenant();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    businessName: '',
    ownerEmail: '',
    rubro: '',
    city: 'Viña del Mar',
    accentColor: BRAND_COLORS[0],
    address: '',
    branchManagerName: '',
    branchManagerRole: 'Jefe de Sede',
    branchManagerPhone: '+56 9 ',
    branchManagerEmail: '',
    branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
    password: 'Pyme#2026!Secure',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createPyme(
        {
          businessName: form.businessName.trim(),
          ownerEmail: form.ownerEmail.trim().toLowerCase(),
          rubro: form.rubro.trim(),
          city: form.city.trim(),
          accentColor: form.accentColor,
          address: form.address.trim() || `Av. Principal 100, ${form.city}`,
          branchManagerName: form.branchManagerName.trim() || 'Encargado Principal',
          branchManagerRole: form.branchManagerRole.trim(),
          branchManagerPhone: form.branchManagerPhone.trim(),
          branchManagerEmail: form.branchManagerEmail.trim() || form.ownerEmail.trim().toLowerCase(),
          branchHours: form.branchHours.trim(),
          mapQuery: `${form.address}, ${form.city}, Chile`,
        },
        form.password.trim() || 'Pyme#2026!Secure'
      );

      setForm({
        businessName: '',
        ownerEmail: '',
        rubro: '',
        city: 'Viña del Mar',
        accentColor: BRAND_COLORS[0],
        address: '',
        branchManagerName: '',
        branchManagerRole: 'Jefe de Sede',
        branchManagerPhone: '+56 9 ',
        branchManagerEmail: '',
        branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
        password: 'Pyme#2026!Secure',
      });
      setIsModalOpen(false);
    } catch {
      alert('Error registrando la nueva empresa.');
    } finally {
      setLoading(false);
    }
  };

  const enterPymeWorkspace = (pymeId: string) => {
    selectPymeById(pymeId);
    setRole('PYME_ADMIN');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Panel Maestro de Plataforma (Super Admin)
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Supervisión global y registro seguro de PyMEs con credenciales criptográficas PBKDF2 y aislamiento multi-tenant.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition"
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
            className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                {/* Logo de la PyME */}
                <div className="h-12 w-12 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  {pyme.logoUrl ? (
                    <img
                      src={pyme.logoUrl}
                      alt={pyme.businessName}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center font-bold text-white text-sm rounded-xl"
                      style={{ backgroundColor: pyme.accentColor }}
                    >
                      {pyme.businessName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    pyme.active
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                  }`}
                >
                  {pyme.active ? 'Operativa' : 'Suspendida'}
                </span>
              </div>

              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{pyme.businessName}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pyme.rubro} · {pyme.city}
              </p>

              <div className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-2.5 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{pyme.ownerEmail}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{pyme.branchManagerName}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{pyme.address}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                onClick={() => togglePymeActive(pyme.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Power className="h-3.5 w-3.5" />
                {pyme.active ? 'Suspender' : 'Activar'}
              </button>

              <button
                onClick={() => enterPymeWorkspace(pyme.id)}
                disabled={!pyme.active}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 dark:bg-indigo-950/70 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
              >
                Auditar Panel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Alta de PyME */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="my-6 w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Registrar Nueva PyME</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nombre Comercial</label>
                  <input
                    required
                    type="text"
                    placeholder="Ej: Panadería El Faro"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Rubro o Giro</label>
                  <input
                    required
                    type="text"
                    placeholder="Alimentos, Ferretería..."
                    value={form.rubro}
                    onChange={(e) => setForm({ ...form, rubro: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Correo Corporativo (Login)
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="admin@elfaro.cl"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Contraseña Inicial de Acceso
                  </label>
                  <div className="relative mt-1">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      required
                      type="text"
                      placeholder="Mínimo 8 caracteres"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm font-mono text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Ciudad</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Dirección Sede</label>
                  <input
                    required
                    type="text"
                    placeholder="Calle Prat 123"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nombre Encargado</label>
                  <input
                    required
                    type="text"
                    placeholder="Carlos Martínez"
                    value={form.branchManagerName}
                    onChange={(e) => setForm({ ...form, branchManagerName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Teléfono / WhatsApp</label>
                  <input
                    required
                    type="text"
                    placeholder="+56 9 1234 5678"
                    value={form.branchManagerPhone}
                    onChange={(e) => setForm({ ...form, branchManagerPhone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Color de Marca</label>
                <div className="flex gap-2">
                  {BRAND_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setForm({ ...form, accentColor: hex })}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        form.accentColor === hex ? 'border-slate-900 scale-110 dark:border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                >
                  {loading ? 'Creando PyME...' : 'Crear Espacio PyME'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
