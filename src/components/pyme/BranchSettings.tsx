import React, { useState } from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  ImagePlus,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { compressImageFile } from '../../utils/formatters';
import { createSvgLogo } from '../../utils/storage';

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const BranchSettings: React.FC = () => {
  const { currentPyme, updatePyme } = useTenant();

  const [form, setForm] = useState({
    businessName: currentPyme.businessName,
    rubro: currentPyme.rubro,
    city: currentPyme.city,
    accentColor: currentPyme.accentColor,
    logoUrl: currentPyme.logoUrl || '',
    address: currentPyme.address || '',
    branchManagerName: currentPyme.branchManagerName || '',
    branchManagerRole: currentPyme.branchManagerRole || 'Encargado de Sede',
    branchManagerPhone: currentPyme.branchManagerPhone || '',
    branchManagerEmail: currentPyme.branchManagerEmail || currentPyme.ownerEmail,
    branchHours: currentPyme.branchHours || 'Lunes a Viernes: 09:00 a 19:00 hrs',
    mapQuery: currentPyme.mapQuery || `${currentPyme.address}, ${currentPyme.city}, Chile`,
  });

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingLogo(true);
      const compressed = await compressImageFile(file, 400, 0.85);
      setForm((prev) => ({ ...prev, logoUrl: compressed }));
    } catch {
      alert('No se pudo procesar la imagen del logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleGenerateDefaultLogo = () => {
    const initials = form.businessName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();
    const svgLogo = createSvgLogo(initials || 'PYME', form.businessName, form.accentColor);
    setForm((prev) => ({ ...prev, logoUrl: svgLogo }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePyme(currentPyme.id, form);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const encodedMapLocation = encodeURIComponent(
    form.mapQuery || `${form.address}, ${form.city}, Chile`
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Identidad de Marca, Sede y Encargado
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Personaliza el logotipo de tu empresa, los datos de atención presencial y la ubicación en mapa para tus clientes.
          </p>
        </div>

        {saveSuccess && (
          <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 animate-in fade-in">
            ✓ ¡Cambios guardados exitosamente!
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        {/* Columna Izquierda: Logo y Marca */}
        <div className="space-y-6">
          {/* Tarjeta de Logotipo */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Logotipo Oficial de la PyME
            </h3>

            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-200/80 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="h-28 w-28 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-white flex items-center justify-center dark:border-slate-700 dark:bg-slate-800">
                {form.logoUrl ? (
                  <img
                    src={form.logoUrl}
                    alt="Logo PyME"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-black text-2xl text-white"
                    style={{ backgroundColor: form.accentColor }}
                  >
                    {form.businessName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingLogo ? 'Subiendo...' : 'Subir Imagen'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleGenerateDefaultLogo}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Generar Vectorial
                </button>

                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400"
                    title="Eliminar logo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <input
                type="url"
                placeholder="O pega URL directa de imagen (https://...)"
                value={form.logoUrl.startsWith('data:') ? '' : form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Color de Acento */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Color de Marca y Vitrina
              </label>
              <div className="flex gap-2">
                {BRAND_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setForm({ ...form, accentColor: hex })}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      form.accentColor === hex ? 'border-slate-900 scale-110 shadow-sm dark:border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Información General de la Empresa */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Empresa
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nombre Comercial</label>
              <input
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Rubro o Giro</label>
              <input
                type="text"
                required
                value={form.rubro}
                onChange={(e) => setForm({ ...form, rubro: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Ciudad Base</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Columna Centro y Derecha: Encargado de Sede y Mapa */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ficha Encargado de Sede */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <UserCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Encargado de Sede y Contacto Directo</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Esta persona y su contacto estarán visibles para los clientes que requieran soporte o visitas.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nombre del Encargado(a)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej: Matías Silva Cornejo"
                  value={form.branchManagerName}
                  onChange={(e) => setForm({ ...form, branchManagerName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Cargo o Especialidad
                </label>
                <input
                  type="text"
                  placeholder="ej: Jefe de Sede y Tostador Principal"
                  value={form.branchManagerRole}
                  onChange={(e) => setForm({ ...form, branchManagerRole: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Teléfono / WhatsApp de Atención
                </label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="+56 9 1234 5678"
                    value={form.branchManagerPhone}
                    onChange={(e) => setForm({ ...form, branchManagerPhone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Correo Electrónico de Sede
                </label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.branchManagerEmail}
                    onChange={(e) => setForm({ ...form, branchManagerEmail: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Dirección Física de la Sede
                </label>
                <div className="relative mt-1">
                  <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Paseo Yugoslavo 145, Cerro Alegre, Valparaíso"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Horarios de Atención al Cliente
                </label>
                <div className="relative mt-1">
                  <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Lunes a Domingo: 08:30 a 20:00 hrs"
                    value={form.branchHours}
                    onChange={(e) => setForm({ ...form, branchHours: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mapa de Ubicación Interactivo */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Ubicación en Mapa para Clientes
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mapa interactivo que visualizan los clientes en tu tienda online.
                </p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodedMapLocation}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Abrir en Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Vista previa del mapa en vivo */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 h-64 sm:h-72 relative dark:border-slate-800 dark:bg-slate-800">
              <iframe
                title="Mapa de Sede"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodedMapLocation}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />
            </div>
          </div>

          {/* Botón Guardar */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition"
            >
              <Save className="h-4 w-4" />
              Guardar Configuración de Sede
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
