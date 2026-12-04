import React, { useState } from 'react';
import { BadgeCheck, Cookie, FileText, Lock, Scale, ShieldCheck } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

export const LegalFooter: React.FC = () => {
  const { currentPyme, role, openLegalModal } = useTenant();
  const [cookiesAccepted, setCookiesAccepted] = useState<boolean>(() => {
    return localStorage.getItem('erp_cookies_consent_v1') === 'accepted';
  });

  const acceptCookies = () => {
    localStorage.setItem('erp_cookies_consent_v1', 'accepted');
    setCookiesAccepted(true);
  };

  return (
    <>
      <footer className="mt-12 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Columna 1: Identificación Tributaria y Comercial */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white text-sm">
                <BadgeCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {role === 'SUPER_ADMIN'
                    ? 'NexoPyME Plataforma Multi-Tenant'
                    : currentPyme.businessName}
                </span>
              </div>

              {role !== 'SUPER_ADMIN' ? (
                <div className="space-y-1 text-slate-500 dark:text-slate-400">
                  <p>
                    <strong className="text-slate-700 dark:text-slate-300">Razón Social:</strong>{' '}
                    {currentPyme.razonSocial}
                  </p>
                  <p className="font-mono">
                    <strong className="font-sans text-slate-700 dark:text-slate-300">RUT:</strong>{' '}
                    {currentPyme.rutEmpresa}
                  </p>
                  <p>
                    <strong className="text-slate-700 dark:text-slate-300">Domicilio:</strong>{' '}
                    {currentPyme.address}, {currentPyme.city}
                  </p>
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Infraestructura tecnológica aislada por comercio con cumplimiento del Reglamento de
                  Comercio Electrónico (DS N° 6) y seguridad criptográfica PBKDF2.
                </p>
              )}
            </div>

            {/* Columna 2: Enlaces Normativos Obligatorios */}
            <div className="space-y-2 text-xs">
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                Transparencia & Normativa Legal
              </h4>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  <button
                    onClick={() => openLegalModal('terms')}
                    className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Términos de Contratación (DS N° 6)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => openLegalModal('consumer_rights')}
                    className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Garantía Legal 6 Meses & Retracto (Ley 21.398)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => openLegalModal('privacy')}
                    className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Privacidad y Datos Personales (Ley 19.628)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => openLegalModal('claims')}
                    className="inline-flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition cursor-pointer"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    Libro Digital de Postventa y Reclamos
                  </button>
                </li>
              </ul>
            </div>

            {/* Columna 3: Sellos Regulatorios */}
            <div className="space-y-2.5 text-xs">
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                Respaldo Operativo
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  DTE SII Boleta / Factura
                </span>
                <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  IVA 19% Incluido
                </span>
                <span className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Cifrado PBKDF2-SHA256
                </span>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                © {new Date().getFullYear()} NexoPyME Chile · Todos los derechos reservados conforme a la
                legislación chilena vigente.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Aviso Discreto de Cookies Técnicas y Privacidad (Ley 19.628) */}
      {!cookiesAccepted && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-40 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95 animate-in fade-in">
          <div className="flex items-start gap-3">
            <Cookie className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">
                Transparencia de Datos y Almacenamiento Local
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Utilizamos almacenamiento estrictamente esencial para mantener tu sesión segura y tu
                carrito activo, sin rastreadores publicitarios de terceros (Ley N° 19.628).
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={acceptCookies}
                  className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  Entendido y Aceptar
                </button>
                <button
                  onClick={() => openLegalModal('privacy')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white underline cursor-pointer"
                >
                  Ver Política
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
