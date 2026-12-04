import React from 'react';
import { ArrowLeft, Compass, Home, Store } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { slugifyText } from '../../utils/formatters';

interface NotFoundPageProps {
  requestedPath: string;
  onReturnHome: (pymeId?: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ requestedPath, onReturnHome }) => {
  const { pymes } = useTenant();
  const activePymes = pymes.filter((p) => p.active);

  return (
    <main
      id="main-content"
      className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-14 sm:py-20 text-center space-y-6"
    >
      <div className="flex h-18 w-18 items-center justify-center rounded-3xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
        <Compass className="h-9 w-9" />
      </div>

      <div className="space-y-2">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
          Error 404 · Enlace no disponible
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          No encontramos esta página
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          La dirección <code className="rounded bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-xs">{requestedPath}</code> no existe o fue trasladada a una nueva URL limpia.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onReturnHome()}
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 dark:bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white shadow-md hover:opacity-95 transition cursor-pointer"
        >
          <Home className="h-4 w-4" />
          Volver al Inicio Principal
        </button>
      </div>

      {/* Accesos directos útiles a las tiendas oficiales */}
      <div className="w-full pt-6 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          O visita directamente una de nuestras PyMEs verificadas:
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 text-left">
          {activePymes.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onReturnHome(p.id)}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs hover:border-indigo-400 transition dark:border-slate-800 dark:bg-slate-900 cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Store className="h-4 w-4 shrink-0" style={{ color: p.accentColor }} />
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">{p.businessName}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                    /tienda/{slugifyText(p.businessName)}
                  </p>
                </div>
              </div>
              <ArrowLeft className="h-3.5 w-3.5 rotate-180 text-slate-400 group-hover:translate-x-0.5 transition" />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
};
