import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

interface PymeExplorerCarouselProps {
  onSelectPyme: (pymeId: string) => void;
}

export const PymeExplorerCarousel: React.FC<PymeExplorerCarouselProps> = ({ onSelectPyme }) => {
  const {
    theme,
    pymes,
    currentPyme,
    favoritePymeIds,
    toggleFavoritePyme,
    pymeDirectoryStats,
  } = useTenant();

  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activePymes = useMemo(() => pymes.filter((p) => p.active), [pymes]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(activePymes.map((p) => p.city)));
    return unique;
  }, [activePymes]);

  const filteredPymes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activePymes.filter((p) => {
      if (onlyFavorites && !favoritePymeIds.includes(p.id)) return false;
      if (selectedCity !== 'ALL' && p.city !== selectedCity) return false;
      if (
        q &&
        !p.businessName.toLowerCase().includes(q) &&
        !p.rubro.toLowerCase().includes(q) &&
        !p.city.toLowerCase().includes(q) &&
        !p.rutEmpresa.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activePymes, onlyFavorites, favoritePymeIds, selectedCity, query]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = direction === 'left' ? -340 : 340;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const activeAccent = currentPyme.accentColor || '#b45309';

  return (
    <section
      id="pyme-explorer"
      className="rounded-3xl border p-4 sm:p-6 shadow-xs backdrop-blur-md transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/85 space-y-4"
      style={
        theme === 'light'
          ? {
              backgroundColor: `color-mix(in srgb, ${activeAccent} 14%, rgba(244, 240, 232, 0.78))`,
              borderColor: `color-mix(in srgb, ${activeAccent} 28%, #d6d3d1)`,
            }
          : undefined
      }
    >
      {/* Cabecera: Título + Buscador de PyME Favorita + Controles del Carrusel */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-xl text-white shadow-2xs"
              style={{ backgroundColor: activeAccent }}
            >
              <Store className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Explora nuestras PyMEs Oficiales
            </h2>
            <span className="rounded-full bg-slate-900/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {filteredPymes.length} de {activePymes.length}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Desliza el carrusel, filtra por ciudad o busca tu tienda favorita para entrar a su catálogo.
          </p>
        </div>

        {/* Buscador directo de PyME + Flechas del Carrusel */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar PyME por nombre, rubro o ciudad..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 pl-10 pr-8 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400 transition"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              title="Anterior"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              title="Siguiente"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Píldoras de Filtro Rápido: Favoritas y Ciudades */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => {
            setOnlyFavorites(false);
            setSelectedCity('ALL');
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
            !onlyFavorites && selectedCity === 'ALL'
              ? 'text-white shadow-2xs'
              : 'bg-white/60 text-slate-700 hover:bg-white/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
          style={!onlyFavorites && selectedCity === 'ALL' ? { backgroundColor: activeAccent } : undefined}
        >
          <Sparkles className="h-3 w-3" />
          Todas las PyMEs
        </button>

        <button
          type="button"
          onClick={() => setOnlyFavorites(!onlyFavorites)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
            onlyFavorites
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/50'
          }`}
        >
          <Heart className={`h-3 w-3 ${onlyFavorites ? 'fill-white' : 'fill-rose-500 text-rose-500'}`} />
          Mis Favoritas ({favoritePymeIds.length})
        </button>

        <span className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 shrink-0" />

        {cities.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => setSelectedCity(selectedCity === city ? 'ALL' : city)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedCity === city
                ? 'text-white shadow-2xs'
                : 'bg-white/60 text-slate-700 hover:bg-white/85 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
            }`}
            style={selectedCity === city ? { backgroundColor: activeAccent } : undefined}
          >
            <MapPin className="h-3 w-3" />
            {city}
          </button>
        ))}
      </div>

      {/* CARRUSEL HORIZONTAL DE TARJETAS DE PYMES */}
      {filteredPymes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-8 px-4 text-center dark:border-slate-800 dark:bg-slate-800/30">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
            No encontramos ninguna PyME con ese criterio de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOnlyFavorites(false);
              setSelectedCity('ALL');
            }}
            className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 underline cursor-pointer"
          >
            Mostrar todas las tiendas disponibles
          </button>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1"
        >
          {filteredPymes.map((pyme) => {
            const isSelected = pyme.id === currentPyme.id;
            const isFav = favoritePymeIds.includes(pyme.id);
            const stats = pymeDirectoryStats[pyme.id] || {
              productCount: 0,
              avgRating: 5.0,
              reviewCount: 0,
              maxDiscount: 0,
            };

            return (
              <div
                key={pyme.id}
                onClick={() => onSelectPyme(pyme.id)}
                className={`group relative w-72 sm:w-80 shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'border-2 shadow-lg'
                    : 'border hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:hover:border-slate-700'
                }`}
                style={{
                  borderColor: isSelected
                    ? pyme.accentColor
                    : theme === 'light'
                      ? `color-mix(in srgb, ${pyme.accentColor} 28%, #d6d3d1)`
                      : undefined,
                  backgroundColor:
                    theme === 'dark'
                      ? `color-mix(in srgb, ${pyme.accentColor} 14%, #0f172a)`
                      : `color-mix(in srgb, ${pyme.accentColor} ${isSelected ? '18%' : '11%'}, #f6f3ec)`,
                }}
              >
                {/* Franja Superior con Color Corporativo Propio de cada PyME y Favorito */}
                <div>
                  <div
                    className="relative h-20 px-4 pt-3 flex items-start justify-between"
                    style={{
                      background: `linear-gradient(135deg, ${pyme.accentColor} 0%, ${pyme.secondaryColor || '#0f172a'} 100%)`,
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      {isSelected && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-900 shadow-xs">
                          ✓ Viendo ahora
                        </span>
                      )}
                      {stats.maxDiscount > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white shadow-xs">
                          <BadgePercent className="h-3 w-3" /> Hasta -{stats.maxDiscount}%
                        </span>
                      )}
                    </div>

                    {/* Botón Guardar PyME Favorita */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoritePyme(pyme.id);
                      }}
                      title={isFav ? 'Quitar de mis PyMEs favoritas' : 'Guardar en mis PyMEs favoritas'}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/40 text-white backdrop-blur-xs hover:bg-slate-950/70 transition cursor-pointer"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 transition ${
                          isFav ? 'fill-rose-500 text-rose-500 scale-110' : 'text-white'
                        }`}
                      />
                    </button>

                    {/* Logo flotante sobre el borde */}
                    <div className="absolute -bottom-5 left-4 h-13 w-13 rounded-2xl overflow-hidden border-2 border-white bg-white shadow-md dark:border-slate-900 dark:bg-slate-900">
                      {pyme.logoUrl ? (
                        <img
                          src={pyme.logoUrl}
                          alt={pyme.businessName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center font-black text-sm text-white"
                          style={{ backgroundColor: pyme.accentColor }}
                        >
                          {pyme.businessName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Información Comercial de la PyME */}
                  <div className="pt-7 px-4 pb-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3 text-indigo-500 shrink-0" />
                        {pyme.city}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {stats.avgRating}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                      {pyme.businessName}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {pyme.rubro}
                    </p>
                  </div>
                </div>

                {/* Pie de Tarjeta */}
                <div className="border-t border-slate-900/10 dark:border-slate-800/80 px-4 py-2.5 flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400">
                    <ShoppingBag className="h-3 w-3" />
                    {stats.productCount} prod. ·{' '}
                    <BadgeCheck className="h-3 w-3 text-emerald-500 inline" /> SII
                  </span>

                  <span
                    className="inline-flex items-center gap-1 font-extrabold"
                    style={isSelected ? { color: pyme.accentColor } : undefined}
                  >
                    {isSelected ? 'Abierta' : 'Explorar'}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
