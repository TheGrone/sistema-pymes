import React, { useEffect, useState } from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  ImagePlus,
  LayoutTemplate,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  Moon,
  PaintBucket,
  Palette,
  Phone,
  Save,
  Sparkles,
  Sun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { PymeCardStyle, PymeHeroStyle } from '../../types/erp';
import { compressImageFile, formatChileanRut } from '../../utils/formatters';
import { createSvgLogo } from '../../utils/storage';

const CURATED_PALETTES = [
  { name: 'Café & Ámbar', primary: '#b45309', secondary: '#f59e0b', bg: '#fffbeb' },
  { name: 'Océano & Cian', primary: '#0369a1', secondary: '#06b6d4', bg: '#f0f9ff' },
  { name: 'Bosque & Menta', primary: '#047857', secondary: '#10b981', bg: '#ecfdf5' },
  { name: 'Rubí & Coral', primary: '#be123c', secondary: '#f43f5e', bg: '#fff1f2' },
  { name: 'Violeta & Magenta', primary: '#6d28d9', secondary: '#ec4899', bg: '#f5f3ff' },
  { name: 'Terracota & Sol', primary: '#c2410c', secondary: '#fb923c', bg: '#fff7ed' },
  { name: 'Esmeralda Intenso', primary: '#15a27a', secondary: '#55b998', bg: '#d1fae5' },
  { name: 'Oliva & Tierra', primary: '#3f6212', secondary: '#84cc16', bg: '#f7fee7' },
];

const DEFAULT_BG_SWATCHES = [
  { label: 'Blanco Limpio', hex: '#f8fafc' },
  { label: 'Crema Café', hex: '#fffbeb' },
  { label: 'Menta Suave', hex: '#ecfdf5' },
  { label: 'Salvia Viva', hex: '#d1fae5' },
  { label: 'Hielo Acero', hex: '#e0f2fe' },
  { label: 'Rosa Pastel', hex: '#ffe4e6' },
  { label: 'Lavanda', hex: '#ede9fe' },
  { label: 'Verde Bosque', hex: '#064e3b' },
  { label: 'Azul Boutique', hex: '#0c4a6e' },
];

export const BranchSettings: React.FC = () => {
  const { currentPyme, updatePyme, theme, setThemeMode, toggleTheme } = useTenant();

  const buildInitialForm = () => ({
    businessName: currentPyme.businessName,
    razonSocial: currentPyme.razonSocial || currentPyme.businessName,
    rutEmpresa: currentPyme.rutEmpresa || '',
    giroComercial: currentPyme.giroComercial || currentPyme.rubro,
    dispatchInfo: currentPyme.dispatchInfo || '',
    rubro: currentPyme.rubro,
    city: currentPyme.city,
    accentColor: currentPyme.accentColor || '#b45309',
    secondaryColor: currentPyme.secondaryColor || '#f59e0b',
    defaultBgColor: currentPyme.defaultBgColor || '#f8fafc',
    heroStyle: (currentPyme.heroStyle || 'gradient') as PymeHeroStyle,
    cardStyle: (currentPyme.cardStyle || 'rounded') as PymeCardStyle,
    slogan: currentPyme.slogan || '',
    promoBannerText: currentPyme.promoBannerText || '',
    logoUrl: currentPyme.logoUrl || '',
    address: currentPyme.address || '',
    branchManagerName: currentPyme.branchManagerName || '',
    branchManagerRole: currentPyme.branchManagerRole || 'Encargado de Sede',
    branchManagerPhone: currentPyme.branchManagerPhone || '',
    branchManagerEmail: currentPyme.branchManagerEmail || currentPyme.ownerEmail,
    branchHours: currentPyme.branchHours || 'Lunes a Viernes: 09:00 a 19:00 hrs',
    mapQuery: currentPyme.mapQuery || `${currentPyme.address}, ${currentPyme.city}, Chile`,
  });

  const [form, setForm] = useState(buildInitialForm);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sincronizar estrictamente con la PyME aislada activa
  useEffect(() => {
    setForm(buildInitialForm());
  }, [currentPyme.id]);

  /**
   * Autoguarda en tiempo real cualquier cambio de identidad visual o color de fondo
   * directamente sobre el tenant actual para que nunca se pierda al cambiar de vista.
   */
  const applyVisualChange = (updates: Partial<ReturnType<typeof buildInitialForm>>) => {
    setForm((prev) => {
      const next = { ...prev, ...updates };
      updatePyme(currentPyme.id, next);
      return next;
    });
  };

  const handleDefaultBgPick = (newBgHex: string) => {
    applyVisualChange({ defaultBgColor: newBgHex });
    // Si el usuario estaba en modo oscuro al elegir su fondo por defecto, pasamos a modo por defecto para que lo vea aplicado de inmediato
    if (theme === 'dark') {
      setThemeMode('light');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingLogo(true);
      const compressed = await compressImageFile(file, 400, 0.85);
      applyVisualChange({ logoUrl: compressed });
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
    const svgLogo = createSvgLogo(initials || 'PYM', form.businessName, form.accentColor);
    applyVisualChange({ logoUrl: svgLogo });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePyme(currentPyme.id, form);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2800);
  };

  const encodedMapLocation = encodeURIComponent(
    form.mapQuery || `${form.address}, ${form.city}, Chile`
  );

  const getPreviewHeroBg = () => {
    if (form.heroStyle === 'editorial') {
      return `linear-gradient(120deg, #090d16 0%, #1e293b 55%, ${form.accentColor} 100%)`;
    }
    if (form.heroStyle === 'glass') {
      return `radial-gradient(circle at 15% 20%, ${form.secondaryColor}55, transparent 50%), linear-gradient(135deg, ${form.accentColor} 0%, #0f172a 90%)`;
    }
    if (form.heroStyle === 'minimal') {
      return form.accentColor;
    }
    return `linear-gradient(135deg, ${form.accentColor} 0%, ${form.secondaryColor} 55%, #0f172a 100%)`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Identidad Propia de Marca, Sede y Datos SII
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
              <Lock className="h-3 w-3" /> Aislado para {currentPyme.businessName}
            </span>
          </div>
          <p className="text-xs sm:text-sm mt-0.5 text-slate-600 dark:text-slate-400">
            Personaliza libremente los colores, fondo armónico, anuncio promocional y logotipo exclusivos de tu local sin afectar a ninguna otra PyME.
          </p>
        </div>

        {saveSuccess && (
          <div
            className="rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-sm animate-in fade-in"
            style={{ backgroundColor: form.accentColor }}
          >
            ✓ ¡Identidad visual aplicada exclusivamente a {form.businessName}!
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* =================================================================
            BLOQUE DESTACADO: ESTUDIO DE IDENTIDAD Y FONDO EXCLUSIVO DE LA PYME
           ================================================================= */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
                style={{ backgroundColor: form.accentColor }}
              >
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Estudio de Color, Fondo por Defecto y Modo Oscuro
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Los cambios de colores y fondo se guardan automáticamente solo para tu PyME.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 transition cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>Ver Fondo por Defecto</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Probar Modo Oscuro</span>
                  </>
                )}
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: form.accentColor }}
              >
                <Save className="h-3.5 w-3.5" />
                <span>Guardar Identidad</span>
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Controles de Color y Estilo (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* 3 Selectores Libres: Primario, Secundario y Fondo por Defecto */}
              <div className="grid gap-3.5 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    1. Color Principal
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.accentColor}
                      onChange={(e) => applyVisualChange({ accentColor: e.target.value })}
                      className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={form.accentColor}
                      onChange={(e) => applyVisualChange({ accentColor: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs font-bold uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    2. Color Secundario
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.secondaryColor}
                      onChange={(e) => applyVisualChange({ secondaryColor: e.target.value })}
                      className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={form.secondaryColor}
                      onChange={(e) => applyVisualChange({ secondaryColor: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs font-bold uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-indigo-200/80 bg-indigo-50/30 p-3 dark:border-indigo-800/60 dark:bg-indigo-950/20">
                  <label className="flex items-center gap-1 text-[11px] font-extrabold text-slate-800 dark:text-slate-200 mb-1.5">
                    <PaintBucket className="h-3 w-3" />
                    3. Fondo por Defecto
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.defaultBgColor}
                      onChange={(e) => handleDefaultBgPick(e.target.value)}
                      className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      value={form.defaultBgColor}
                      onChange={(e) => handleDefaultBgPick(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs font-bold uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Selector Rápido de Tonos de Fondo por Defecto */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Tonos de Fondo de Página por Defecto (antes de activar Modo Oscuro)
                  </label>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    ✓ Autoguardado activo
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_BG_SWATCHES.map((sw) => {
                    const isSelected =
                      form.defaultBgColor.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => handleDefaultBgPick(sw.hex)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-slate-300"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span>{sw.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paletas Completas Curadas */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Temas Completos de Identidad + Fondo (1 clic)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CURATED_PALETTES.map((pal) => {
                    const active =
                      form.accentColor.toLowerCase() === pal.primary.toLowerCase();
                    return (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => {
                          applyVisualChange({
                            accentColor: pal.primary,
                            secondaryColor: pal.secondary,
                            defaultBgColor: pal.bg,
                          });
                          if (theme === 'dark') setThemeMode('light');
                        }}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <span className="flex -space-x-1">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/50"
                            style={{ backgroundColor: pal.primary }}
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/50"
                            style={{ backgroundColor: pal.secondary }}
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-slate-300"
                            style={{ backgroundColor: pal.bg }}
                          />
                        </span>
                        <span>{pal.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estilo de Portada y Forma de Tarjetas */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    <LayoutTemplate className="h-3.5 w-3.5" />
                    Diseño de Portada de Tienda
                  </label>
                  <select
                    value={form.heroStyle}
                    onChange={(e) =>
                      applyVisualChange({ heroStyle: e.target.value as PymeHeroStyle })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white cursor-pointer"
                  >
                    <option value="gradient">Degradado Vibrante Dual</option>
                    <option value="editorial">Editorial Elegante Oscuro</option>
                    <option value="glass">Cristal Luminoso Moderno</option>
                    <option value="minimal">Minimalista Color Sólido</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Acabado de Tarjetas de Producto
                  </label>
                  <select
                    value={form.cardStyle}
                    onChange={(e) =>
                      applyVisualChange({ cardStyle: e.target.value as PymeCardStyle })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white cursor-pointer"
                  >
                    <option value="rounded">Curvo Orgánico (Suave)</option>
                    <option value="sharp">Ejecutivo Recto (Industrial / Tech)</option>
                    <option value="bordered">Enmarcado con Borde de Marca</option>
                  </select>
                </div>
              </div>

              {/* Frase Sello y Cinta Promocional */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Slogan / Sello Diferenciador
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Café recién tostado frente al puerto"
                    value={form.slogan}
                    onChange={(e) => applyVisualChange({ slogan: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    <Megaphone className="h-3.5 w-3.5" />
                    Cinta de Oferta / Anuncio Propio
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Envío gratis por compras sobre $25.000"
                    value={form.promoBannerText}
                    onChange={(e) => applyVisualChange({ promoBannerText: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Simulador en Vivo del Lienzo Armonizado + Vitrina de esta PyME (5 cols) */}
            <div
              className="lg:col-span-5 space-y-3 rounded-2xl border border-slate-300/70 p-4 transition-colors duration-200 dark:border-slate-700"
              style={{
                backgroundColor:
                  theme === 'dark'
                    ? '#020617'
                    : `color-mix(in srgb, ${form.defaultBgColor} 22%, #f8fafc 78%)`,
              }}
            >
              <div
                className={`flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${
                  theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                <span>
                  {theme === 'dark'
                    ? '🌙 Vista en Modo Oscuro'
                    : `☀️ Fondo Armonizado (${form.defaultBgColor})`}
                </span>
                <span className="font-mono">{form.accentColor}</span>
              </div>

              {form.promoBannerText && (
                <div
                  className="rounded-xl px-3 py-1.5 text-[11px] font-bold text-white text-center truncate shadow-2xs"
                  style={{
                    background: `linear-gradient(90deg, ${form.accentColor}, ${form.secondaryColor})`,
                  }}
                >
                  {form.promoBannerText}
                </div>
              )}

              <div
                className={`p-5 text-white shadow-md transition-all ${
                  form.cardStyle === 'sharp' ? 'rounded-xl' : 'rounded-3xl'
                }`}
                style={{ background: getPreviewHeroBg() }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-13 w-13 shrink-0 rounded-2xl overflow-hidden border-2 border-white/30 bg-white/15 p-0.5">
                    {form.logoUrl ? (
                      <img
                        src={form.logoUrl}
                        alt="Preview"
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center font-black text-base rounded-xl"
                        style={{ backgroundColor: form.accentColor }}
                      >
                        {form.businessName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                      {form.city}
                    </span>
                    <h4 className="font-black text-base truncate mt-0.5">{form.businessName}</h4>
                    {form.slogan && (
                      <p className="text-[11px] text-white/90 italic truncate">"{form.slogan}"</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <span
                    className="rounded-xl px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs"
                    style={{ backgroundColor: form.secondaryColor }}
                  >
                    Botón Acento
                  </span>
                  <span className="rounded-xl bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                    Sede & Mapa
                  </span>
                </div>
              </div>

              {/* Mini tarjeta ejemplo sobre el fondo elegido */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3 text-xs shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Tarjeta sobre tu fondo</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Contraste limpio garantizado en ambos modos
                  </p>
                </div>
                <span
                  className="rounded-lg px-2.5 py-1 text-[10px] font-bold text-white"
                  style={{ backgroundColor: form.accentColor }}
                >
                  $13.990
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================
            BLOQUE INFERIOR: LOGOTIPO, DATOS SII, ENCARGADO Y MAPA
           ================================================================= */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Columna Izquierda: Logotipo y Datos Legales SII */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ImagePlus className="h-4 w-4" style={{ color: form.accentColor }} />
                Logotipo Oficial de tu Local
              </h3>

              <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-200/80 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="h-24 w-24 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-white flex items-center justify-center dark:border-slate-700 dark:bg-slate-800">
                  {form.logoUrl ? (
                    <img src={form.logoUrl} alt="Logo PyME" className="h-full w-full object-cover" />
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
                  <label
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                    style={{ backgroundColor: form.accentColor }}
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploadingLogo ? 'Subiendo...' : 'Subir Logo'}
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
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    Generar con mi Color
                  </button>

                  {form.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                      className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 cursor-pointer"
                      title="Eliminar logo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="h-4 w-4" style={{ color: form.accentColor }} />
                Datos Legales y Comerciales (SII)
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nombre Comercial / Marca
                </label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Razón Social Tributaria
                </label>
                <input
                  type="text"
                  required
                  value={form.razonSocial}
                  onChange={(e) => setForm({ ...form, razonSocial: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  RUT Empresa
                </label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={form.rutEmpresa}
                  onChange={(e) => setForm({ ...form, rutEmpresa: formatChileanRut(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Giro Comercial SII
                </label>
                <input
                  type="text"
                  required
                  value={form.giroComercial}
                  onChange={(e) =>
                    setForm({ ...form, giroComercial: e.target.value, rubro: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Ciudad Base
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Promesa de Retiro / Despacho
                </label>
                <input
                  type="text"
                  placeholder="Ej: Retiro gratis en 30 min · Despacho 24h"
                  value={form.dispatchInfo}
                  onChange={(e) => setForm({ ...form, dispatchInfo: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Columna Derecha: Encargado de Sede y Mapa */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <UserCheck className="h-5 w-5" style={{ color: form.accentColor }} />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Encargado de Sede y Contacto Directo
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Visible para tus clientes en la pestaña de sede y atención postventa.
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
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Horarios de Atención
                  </label>
                  <div className="relative mt-1">
                    <Clock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={form.branchHours}
                      onChange={(e) => setForm({ ...form, branchHours: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MapPin className="h-4 w-4" style={{ color: form.accentColor }} />
                    Ubicación en Mapa para Clientes
                  </h3>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodedMapLocation}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                  style={{ color: form.accentColor }}
                >
                  Abrir en Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 h-60 sm:h-68 relative dark:border-slate-800 dark:bg-slate-800">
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

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:opacity-95 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${form.accentColor}, ${form.secondaryColor})`,
                }}
              >
                <Save className="h-4 w-4" />
                Guardar Identidad Exclusiva de {form.businessName}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
