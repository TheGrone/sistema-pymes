import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BadgeCheck,
  BadgePercent,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ReceiptText,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { CustomerOrder, Product } from '../../types/erp';
import {
  calculateChileanTax,
  formatChileanRut,
  formatCLP,
  getDiscountPercent,
  isValidChileanRut,
} from '../../utils/formatters';
import { PymeExplorerCarousel } from './PymeExplorerCarousel';
import { trackConversionEvent } from '../../utils/telemetryAndBackup';

type SortOption = 'featured' | 'discount' | 'price_asc' | 'price_desc';

export const PublicCatalog: React.FC = () => {
  const {
    currentPyme,
    selectStorePyme,
    currentUser,
    pymeCategories,
    pymeProducts,
    pymePayments,
    pymeReviews,
    addReview,
    processStoreCheckout,
    openLegalModal,
  } = useTenant();

  const [activeTab, setActiveTab] = useState<'catalog' | 'branch'>('catalog');
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [search, setSearch] = useState<string>('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');

  // Campos de Checkout Tributario y Legal
  const [taxDocType, setTaxDocType] = useState<'BOLETA' | 'FACTURA'>('BOLETA');
  const [buyerRut, setBuyerRut] = useState<string>(currentUser?.rut || '');
  const [buyerRazonSocial, setBuyerRazonSocial] = useState<string>('');
  const [buyerGiro, setBuyerGiro] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [acceptedCheckoutTerms, setAcceptedCheckoutTerms] = useState<boolean>(true);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);

  // Modal de Detalle de Producto y Reseñas (con Honeypot antispam)
  const [inspectingProduct, setInspectingProduct] = useState<Product | null>(null);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [honeypotTrap, setHoneypotTrap] = useState('');
  const [reviewSent, setReviewSent] = useState(false);

  const enabledPayments = useMemo(
    () => pymePayments.filter((pm) => pm.enabled),
    [pymePayments]
  );

  const storeGlobalRating = useMemo(() => {
    if (pymeReviews.length === 0) return { avg: 5.0, count: 0 };
    const sum = pymeReviews.reduce((acc, r) => acc + r.rating, 0);
    return { avg: Number((sum / pymeReviews.length).toFixed(1)), count: pymeReviews.length };
  }, [pymeReviews]);

  const visibleProducts = useMemo(() => {
    const q = search.toLowerCase();
    const filtered = pymeProducts.filter((p) => {
      if (!p.active) return false;
      if (selectedCat !== 'ALL' && p.categoryId !== selectedCat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'discount') {
        return getDiscountPercent(b.price, b.compareAtPrice) - getDiscountPercent(a.price, a.compareAtPrice);
      }
      // featured default
      return Number(b.featured) - Number(a.featured);
    });
  }, [pymeProducts, selectedCat, search, sortBy]);

  const addToCart = (productId: string, maxStock: number) => {
    setConfirmedOrder(null);
    setCheckoutError(null);
    const prod = pymeProducts.find((p) => p.id === productId);
    if (prod) {
      trackConversionEvent('add_to_cart', currentPyme.businessName, prod.name, prod.price);
    }
    setCart((prev) => {
      const currentQty = prev[productId] ?? 0;
      if (currentQty >= maxStock) return prev;
      return { ...prev, [productId]: currentQty + 1 };
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const currentQty = prev[productId] ?? 0;
      if (currentQty <= 1) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: currentQty - 1 };
    });
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, quantity]) => {
        const product = pymeProducts.find((p) => p.id === productId);
        return product ? { product, quantity } : null;
      })
      .filter(Boolean) as { product: Product; quantity: number }[];
  }, [cart, pymeProducts]);

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const totalSavings = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const diff = (item.product.compareAtPrice || item.product.price) - item.product.price;
        return sum + Math.max(0, diff) * item.quantity;
      }, 0),
    [cartItems]
  );

  const taxBreakdown = useMemo(() => calculateChileanTax(totalAmount), [totalAmount]);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setCheckoutError(null);

    if (!acceptedCheckoutTerms) {
      setCheckoutError('Debes aceptar los Términos y Condiciones antes de emitir la compra.');
      return;
    }

    if (taxDocType === 'FACTURA') {
      if (!buyerRut || !isValidChileanRut(buyerRut)) {
        setCheckoutError('Ingresa un RUT tributario válido (Módulo 11) para emitir Factura Electrónica.');
        return;
      }
      if (!buyerRazonSocial.trim() || !buyerGiro.trim()) {
        setCheckoutError('Completa Razón Social y Giro Comercial para la Factura SII.');
        return;
      }
    }

    const finalEmail = currentUser?.email || guestEmail.trim();
    const finalName = currentUser?.name || guestName.trim();
    if (!finalEmail || !finalName) {
      setCheckoutError('Indica tu nombre y correo electrónico para enviarte la Boleta/Factura Electrónica.');
      return;
    }

    const selectedMethod =
      enabledPayments.find((p) => p.id === selectedPaymentId) || enabledPayments[0];
    const methodName = selectedMethod?.name || 'Pago Directo Verificado';

    const order = processStoreCheckout(
      cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      methodName,
      {
        taxDocumentType: taxDocType,
        buyerRut: buyerRut || currentUser?.rut,
        buyerRazonSocial: taxDocType === 'FACTURA' ? buyerRazonSocial : undefined,
        buyerGiro: taxDocType === 'FACTURA' ? buyerGiro : undefined,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: currentUser?.phone,
        acceptedTerms: acceptedCheckoutTerms,
      }
    );

    setCart({});
    setConfirmedOrder(order);
    trackConversionEvent(
      'purchase',
      currentPyme.businessName,
      `${order.taxDocumentType} ${order.folioSii}`,
      order.totalAmount
    );
  };

  const inspectingReviews = useMemo(() => {
    if (!inspectingProduct) return [];
    return pymeReviews.filter((r) => r.productId === inspectingProduct.id);
  }, [pymeReviews, inspectingProduct]);

  const inspectingAverageRating = useMemo(() => {
    if (inspectingReviews.length === 0) return 5.0;
    const sum = inspectingReviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / inspectingReviews.length).toFixed(1));
  }, [inspectingReviews]);

  const handleAddReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filtro Antispam Honeypot silencioso contra bots
    if (honeypotTrap.trim() !== '') return;
    if (!inspectingProduct || !reviewComment.trim()) return;
    addReview(
      inspectingProduct.id,
      reviewAuthor || currentUser?.name || 'Comprador Verificado',
      reviewRating,
      reviewComment
    );
    setReviewComment('');
    setReviewAuthor('');
    setReviewRating(5);
    setReviewSent(true);
    setTimeout(() => setReviewSent(false), 3000);
  };

  const getProductRatingInfo = (productId: string) => {
    const revs = pymeReviews.filter((r) => r.productId === productId);
    if (revs.length === 0) return { avg: 5.0, count: 0 };
    const avg = revs.reduce((a, b) => a + b.rating, 0) / revs.length;
    return { avg: Number(avg.toFixed(1)), count: revs.length };
  };

  const cleanPhoneForWhatsApp = (phone: string) => phone.replace(/[^\d]/g, '');

  const encodedMapLocation = encodeURIComponent(
    currentPyme.mapQuery || `${currentPyme.address}, ${currentPyme.city}, Chile`
  );

  const brandPrimary = currentPyme.accentColor || '#b45309';
  const brandSecondary = currentPyme.secondaryColor || brandPrimary;
  const heroStyle = currentPyme.heroStyle || 'gradient';
  const cardStyle = currentPyme.cardStyle || 'rounded';

  const heroBackground = useMemo(() => {
    if (heroStyle === 'editorial') {
      return `linear-gradient(120deg, #090d16 0%, #1e293b 55%, ${brandPrimary} 100%)`;
    }
    if (heroStyle === 'glass') {
      return `radial-gradient(circle at 18% 20%, ${brandSecondary}55, transparent 48%), linear-gradient(135deg, ${brandPrimary} 0%, #0f172a 88%)`;
    }
    if (heroStyle === 'minimal') {
      return `linear-gradient(135deg, ${brandPrimary} 0%, ${brandPrimary}dd 100%)`;
    }
    return `radial-gradient(circle at 85% 15%, rgba(255,255,255,0.2), transparent 45%), linear-gradient(135deg, ${brandPrimary} 0%, ${brandSecondary} 48%, #090d16 100%)`;
  }, [heroStyle, brandPrimary, brandSecondary]);

  const cardRadiusClass =
    cardStyle === 'sharp' ? 'rounded-xl' : cardStyle === 'bordered' ? 'rounded-2xl' : 'rounded-3xl';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-4 sm:px-6 sm:py-6 pb-24 lg:pb-10">
      {/* Carrusel Interactivo + Buscador y Favoritos de PyMEs para Compradores y Visitantes */}
      {currentUser?.role !== 'PYME_ADMIN' && (
        <PymeExplorerCarousel
          onSelectPyme={(id) => {
            selectStorePyme(id);
            setSelectedCat('ALL');
            setCart({});
            setConfirmedOrder(null);
            setActiveTab('catalog');
          }}
        />
      )}

      {/* Cinta Promocional Exclusiva de esta PyME */}
      {currentPyme.promoBannerText && (
        <div
          className="rounded-2xl px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-sm"
          style={{
            background: `linear-gradient(90deg, ${brandPrimary} 0%, ${brandSecondary} 100%)`,
          }}
        >
          {currentPyme.promoBannerText}
        </div>
      )}

      {/* =====================================================================
          HERO COMERCIAL CON IDENTIDAD VISUAL EXCLUSIVA DE ESTA PYME
         ===================================================================== */}
      <section
        className={`relative overflow-hidden ${cardRadiusClass} p-6 sm:p-9 text-white shadow-xl`}
        style={{ background: heroBackground }}
      >
        {/* Decoración ambiental */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full blur-3xl opacity-30"
          style={{ backgroundColor: brandSecondary }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            {/* Sellos superiores */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-md border border-white/20">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                Tienda Oficial · RUT {currentPyme.rutEmpresa}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-200 border border-amber-300/25">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {storeGlobalRating.avg} ({storeGlobalRating.count} reseñas verificadas)
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-200 border border-emerald-400/25">
                <ReceiptText className="h-3.5 w-3.5" />
                Emisor DTE SII
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl overflow-hidden border-2 border-white/25 bg-white/10 backdrop-blur-md p-1 shadow-lg">
                {currentPyme.logoUrl ? (
                  <img
                    src={currentPyme.logoUrl}
                    alt={currentPyme.businessName}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-black text-xl text-white rounded-xl"
                    style={{ backgroundColor: currentPyme.accentColor }}
                  >
                    {currentPyme.businessName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                  {currentPyme.businessName}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-white/90 font-medium">
                  {currentPyme.rubro} · {currentPyme.city}
                </p>
                {currentPyme.slogan && (
                  <p className="mt-1 text-xs sm:text-sm text-white/80 italic">
                    "{currentPyme.slogan}"
                  </p>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/80 flex items-center gap-2">
              <Truck className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>
                {currentPyme.dispatchInfo ||
                  `Retiro gratis en nuestra sede de ${currentPyme.city} y despacho rápido garantizado.`}
              </span>
            </p>
          </div>

          {/* Botones de Conversión Directa */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            {currentPyme.branchManagerPhone && (
              <a
                href={`https://wa.me/${cleanPhoneForWhatsApp(
                  currentPyme.branchManagerPhone
                )}?text=${encodeURIComponent(
                  `Hola ${currentPyme.branchManagerName}, vi el catálogo online de ${currentPyme.businessName} y quisiera consultar por disponibilidad.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent(
                    'whatsapp_lead',
                    currentPyme.businessName,
                    'Contacto WhatsApp desde portada'
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-950/30 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Comprar o Consultar por WhatsApp</span>
              </a>
            )}

            <button
              onClick={() => setActiveTab(activeTab === 'branch' ? 'catalog' : 'branch')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                {activeTab === 'branch'
                  ? 'Volver al Catálogo de Ofertas'
                  : `Ver Sede y Mapa (${currentPyme.city})`}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SELLO DE GARANTÍAS COMERCIALES Y LEGALES ( CONVERSIÓN + CONFIANZA )
         ===================================================================== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div
            className="rounded-xl p-2 text-white shrink-0"
            style={{ backgroundColor: brandPrimary }}
          >
            <ReceiptText className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Boleta o Factura SII</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">IVA 19% transparente incluido</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Garantía Legal 6 Meses</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Cambio o devolución Ley 21.398</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-xl bg-amber-50 p-2 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400 shrink-0">
            <RotateCcw className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Derecho a Retracto</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">10 días corridos (Art. 3 bis)</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-xl bg-violet-50 p-2 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400 shrink-0">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Stock 100% Real</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Retiro sin costo en sucursal</p>
          </div>
        </div>
      </section>

      {/* Pestañas de Navegación con el Color Propio de la PyME */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === 'catalog'
                ? 'text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            style={activeTab === 'catalog' ? { backgroundColor: brandPrimary } : undefined}
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            Catálogo & Ofertas ({pymeProducts.filter((p) => p.active).length})
          </button>

          <button
            onClick={() => setActiveTab('branch')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === 'branch'
                ? 'text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            style={activeTab === 'branch' ? { backgroundColor: brandPrimary } : undefined}
          >
            <MapPin className="h-4 w-4" />
            Sede Física, Mapa y Datos Legales
          </button>
        </div>

        {totalCartCount > 0 && (
          <a
            href="#checkout-panel"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{totalCartCount} prod.</span>
            <span>•</span>
            <span>{formatCLP(totalAmount)}</span>
          </a>
        )}
      </div>

      {/* =====================================================================
          PESTAÑA 1: CATÁLOGO DE ALTA CONVERSIÓN + CARRITO CON DTE
         ===================================================================== */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Barra de Categorías, Buscador y Ordenamiento */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              <button
                onClick={() => setSelectedCat('ALL')}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${selectedCat === 'ALL'
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-slate-800 dark:border dark:border-slate-700'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
              >
                Todos ({pymeProducts.filter((p) => p.active).length})
              </button>

              {pymeCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${selectedCat === cat.id
                      ? 'text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  style={selectedCat === cat.id ? { backgroundColor: cat.color } : undefined}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: selectedCat === cat.id ? '#ffffff' : cat.color }}
                  />
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar producto o marca..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer w-full"
                >
                  <option value="featured" className="dark:bg-slate-900">Destacados primero</option>
                  <option value="discount" className="dark:bg-slate-900">Mayor descuento</option>
                  <option value="price_asc" className="dark:bg-slate-900">Precio: menor a mayor</option>
                  <option value="price_desc" className="dark:bg-slate-900">Precio: mayor a menor</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* GRILLA DE PRODUCTOS (8 COLUMNAS EN DESKTOP) */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {visibleProducts.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                  <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-300">
                    No encontramos productos con ese filtro
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCat('ALL');
                      setSearch('');
                    }}
                    className="mt-3 text-xs font-bold text-indigo-600 dark:text-indigo-400 underline cursor-pointer"
                  >
                    Ver todo el catálogo
                  </button>
                </div>
              ) : (
                visibleProducts.map((prod) => {
                  const category = pymeCategories.find((c) => c.id === prod.categoryId);
                  const ratingInfo = getProductRatingInfo(prod.id);
                  const isAvailable = prod.stock > 0;
                  const discountPct = getDiscountPercent(prod.price, prod.compareAtPrice);
                  const prodTax = calculateChileanTax(prod.price);
                  const qtyInCart = cart[prod.id] || 0;

                  return (
                    <article
                      key={prod.id}
                      className={`group flex flex-col justify-between overflow-hidden ${cardRadiusClass} border bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl dark:bg-slate-900 ${
                        cardStyle === 'bordered'
                          ? 'border-2'
                          : 'border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                      style={
                        cardStyle === 'bordered'
                          ? { borderColor: `${brandPrimary}55` }
                          : undefined
                      }
                    >
                      <div>
                        {/* Imagen y Etiquetas de Conversión */}
                        <div
                          onClick={() => setInspectingProduct(prod)}
                          className="relative h-48 sm:h-52 w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-800"
                        >
                          <img
                            src={prod.imageUrl}
                            alt={`${prod.name} - ${currentPyme.businessName} en ${currentPyme.city}`}
                            width={600}
                            height={420}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />

                          {/* Badges Superiores Izquierdos */}
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                            {discountPct > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-black text-white shadow-sm">
                                <BadgePercent className="h-3 w-3" />-{discountPct}%
                              </span>
                            )}

                            {prod.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow-sm">
                                <Flame className="h-3 w-3 fill-slate-950" /> Más Vendido
                              </span>
                            )}

                            {category && !prod.featured && (
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
                                style={{ backgroundColor: category.color }}
                              >
                                {category.name}
                              </span>
                            )}
                          </div>

                          <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 px-2 py-0.5 text-[10px] font-mono text-white backdrop-blur-xs">
                            {prod.sku}
                          </span>
                        </div>

                        {/* Cuerpo de la Tarjeta */}
                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectingProduct(prod)}
                              className="flex items-center gap-1 cursor-pointer"
                            >
                              <div className="flex text-amber-400">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-3.5 w-3.5 ${s <= Math.round(ratingInfo.avg)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-200 dark:text-slate-700'
                                      }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                {ratingInfo.avg}
                              </span>
                              <span className="text-[11px] text-slate-400">({ratingInfo.count})</span>
                            </button>

                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${isAvailable
                                  ? prod.stock <= prod.minStock
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                                }`}
                            >
                              {isAvailable
                                ? prod.stock <= prod.minStock
                                  ? `¡Últimas ${prod.stock} un.!`
                                  : `Stock: ${prod.stock} disp.`
                                : 'Sin Stock'}
                            </span>
                          </div>

                          <h2
                            onClick={() => setInspectingProduct(prod)}
                            className="font-extrabold text-slate-900 dark:text-white cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition text-base leading-snug"
                          >
                            {prod.name}
                          </h2>

                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {prod.description}
                          </p>

                          {/* Bloque de Precio Comercial + Transparencia Tributaria */}
                          <div className="pt-1.5">
                            <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                {formatCLP(prod.price)}
                              </span>
                              {prod.compareAtPrice && prod.compareAtPrice > prod.price && (
                                <span className="text-xs font-semibold text-slate-400 line-through">
                                  {formatCLP(prod.compareAtPrice)}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                              IVA (19%) incluido · Neto {formatCLP(prodTax.net)} · Garantía{' '}
                              {prod.warrantyMonths || 6} meses
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Pie de Tarjeta orientando a Acción Rápida */}
                      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 flex items-center justify-between gap-2 dark:border-slate-800 dark:bg-slate-900/60">
                        <button
                          onClick={() => setInspectingProduct(prod)}
                          className="text-xs font-bold text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition cursor-pointer"
                        >
                          Ficha & Opiniones
                        </button>

                        {qtyInCart > 0 ? (
                          <div
                            className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-white shadow-xs"
                            style={{ backgroundColor: brandPrimary }}
                          >
                            <button
                              onClick={() => removeFromCart(prod.id)}
                              className="rounded-lg p-1 hover:bg-white/15 transition cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-black min-w-5 text-center">{qtyInCart}</span>
                            <button
                              onClick={() => addToCart(prod.id, prod.stock)}
                              disabled={qtyInCart >= prod.stock}
                              className="rounded-lg p-1 hover:bg-white/15 disabled:opacity-40 transition cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(prod.id, prod.stock)}
                            disabled={!isAvailable}
                            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-98 disabled:bg-slate-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-600 disabled:cursor-not-allowed cursor-pointer"
                            style={
                              isAvailable ? { backgroundColor: currentPyme.accentColor } : undefined
                            }
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>Agregar</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* ===============================================================
                PANEL DE CHECKOUT CON EMISIÓN DTE (BOLETA / FACTURA SII)
               =============================================================== */}
            <aside
              id="checkout-panel"
              className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div
                    className="rounded-xl p-2 text-white"
                    style={{ backgroundColor: brandPrimary }}
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Resumen de Compra
                    </h2>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Proveedor: {currentPyme.razonSocial}
                    </p>
                  </div>
                </div>
                {cartItems.length > 0 && (
                  <button
                    onClick={() => setCart({})}
                    className="text-xs font-bold text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                  >
                    Vaciar
                  </button>
                )}
              </div>

              {/* COMPROBANTE DTE EMITIDO TRAS COMPRAR */}
              {confirmedOrder && (
                <div className="rounded-2xl bg-emerald-50/90 p-4 text-xs text-emerald-950 border border-emerald-200 space-y-2.5 dark:bg-emerald-950/50 dark:text-emerald-100 dark:border-emerald-800/70 animate-in fade-in">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="font-extrabold text-sm">¡Compra Confirmada y DTE Emitido!</p>
                      <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                        {confirmedOrder.taxDocumentType === 'FACTURA'
                          ? 'Factura Electrónica SII'
                          : 'Boleta Electrónica SII'}{' '}
                        Folio <strong>{confirmedOrder.folioSii}</strong>
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 p-2.5 font-mono text-[11px] space-y-1 border border-emerald-200/60 dark:border-emerald-800/60">
                    <div className="flex justify-between">
                      <span>Emisor RUT:</span>
                      <span>{confirmedOrder.pymeRut}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Monto Neto:</span>
                      <span>{formatCLP(confirmedOrder.netAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>IVA (19%):</span>
                      <span>{formatCLP(confirmedOrder.ivaAmount)}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-emerald-200 dark:border-slate-700 pt-1">
                      <span>Total Pagado:</span>
                      <span>{formatCLP(confirmedOrder.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              )}

              {cartItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  <ShoppingBag className="mx-auto h-9 w-9 text-slate-200 dark:text-slate-700 mb-2" />
                  <p className="font-semibold text-slate-600 dark:text-slate-400">
                    Tu bolsa de compras está vacía
                  </p>
                  <p className="mt-0.5 text-[11px]">
                    Agrega productos para calcular Neto, IVA y documento tributario.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Lista de ítems */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto pr-1">
                    {cartItems.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatCLP(product.price)} c/u
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="h-6 w-6 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold text-slate-800 dark:text-slate-100">
                            {quantity}
                          </span>
                          <button
                            onClick={() => addToCart(product.id, product.stock)}
                            className="h-6 w-6 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-bold text-slate-900 dark:text-white min-w-16 text-right shrink-0">
                          {formatCLP(product.price * quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Ahorro Promocional */}
                  {totalSavings > 0 && (
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/60 px-3 py-2 flex items-center justify-between text-xs font-bold text-rose-700 dark:text-rose-300">
                      <span>¡Ahorro aplicado en ofertas!</span>
                      <span>-{formatCLP(totalSavings)}</span>
                    </div>
                  )}

                  {/* Desglose Tributario Chileno (Neto + IVA 19% = Total) */}
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1.5 text-xs border border-slate-200/70 dark:border-slate-700/70">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Monto Neto</span>
                      <span>{formatCLP(taxBreakdown.net)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>IVA (19% SII)</span>
                      <span>{formatCLP(taxBreakdown.iva)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Retiro en Sede ({currentPyme.city})</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">GRATIS</span>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex items-center justify-between text-base font-black text-slate-900 dark:text-white">
                      <span>Total a Pagar</span>
                      <span>{formatCLP(taxBreakdown.total)}</span>
                    </div>
                  </div>

                  {/* Selector Documento Tributario SII */}
                  <div className="space-y-2.5 pt-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Documento Tributario Electrónico (SII)
                    </label>
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                      <button
                        type="button"
                        onClick={() => setTaxDocType('BOLETA')}
                        className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${taxDocType === 'BOLETA'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                            : 'text-slate-500 dark:text-slate-400'
                          }`}
                      >
                        Boleta Electrónica
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaxDocType('FACTURA')}
                        className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${taxDocType === 'FACTURA'
                            ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-2xs'
                            : 'text-slate-500 dark:text-slate-400'
                          }`}
                      >
                        Factura Empresa
                      </button>
                    </div>

                    {taxDocType === 'FACTURA' && (
                      <div className="space-y-2 rounded-2xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
                        <input
                          type="text"
                          placeholder="RUT Empresa Receptora (Ej: 76.998.120-9)"
                          maxLength={12}
                          value={buyerRut}
                          onChange={(e) => setBuyerRut(formatChileanRut(e.target.value))}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-mono dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Razón Social Receptora"
                          value={buyerRazonSocial}
                          onChange={(e) => setBuyerRazonSocial(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Giro Comercial SII"
                          value={buyerGiro}
                          onChange={(e) => setBuyerGiro(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs dark:text-white"
                        />
                      </div>
                    )}
                  </div>

                  {/* Datos del Comprador si no ha iniciado sesión */}
                  {!currentUser && (
                    <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Datos para envío de comprobante
                      </p>
                      <input
                        type="text"
                        placeholder="Tu Nombre y Apellido *"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs dark:text-white"
                      />
                      <input
                        type="email"
                        placeholder="Correo para recibir tu Boleta/Factura *"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs dark:text-white"
                      />
                    </div>
                  )}

                  {/* Medios de Pago */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <CreditCard className="h-4 w-4" />
                      Medio de Pago Autorizado
                    </p>

                    {enabledPayments.map((pm, idx) => {
                      const isChecked = selectedPaymentId
                        ? selectedPaymentId === pm.id
                        : idx === 0;
                      return (
                        <label
                          key={pm.id}
                          className={`block cursor-pointer rounded-2xl border p-2.5 text-xs transition ${isChecked
                              ? 'border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/40'
                              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={isChecked}
                              onChange={() => setSelectedPaymentId(pm.id)}
                            />
                            <span>{pm.name}</span>
                          </div>
                          <p className="mt-1 pl-5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            {pm.instructions}
                          </p>
                        </label>
                      );
                    })}
                  </div>

                  {/* Aceptación Contractual DS N° 6 Comercio Electrónico */}
                  <label className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={acceptedCheckoutTerms}
                      onChange={(e) => setAcceptedCheckoutTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-indigo-600"
                    />
                    <span>
                      He leído y acepto los{' '}
                      <button
                        type="button"
                        onClick={() => openLegalModal('terms')}
                        className="font-bold text-indigo-600 dark:text-indigo-400 underline"
                      >
                        Términos de Contratación
                      </button>{' '}
                      y condiciones de despacho/retiro informadas según DS N° 6.
                    </span>
                  </label>

                  {checkoutError && (
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200">
                      {checkoutError}
                    </div>
                  )}

                  <button
                    onClick={handleCheckout}
                    className="w-full rounded-2xl py-3.5 text-xs font-black text-white shadow-md transition hover:opacity-95 cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${brandPrimary}, ${brandSecondary})`,
                    }}
                  >
                    Confirmar Compra · {formatCLP(totalAmount)}
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 2: SEDE FÍSICA, IDENTIFICACIÓN LEGAL DEL PROVEEDOR Y MAPA
         ===================================================================== */}
      {activeTab === 'branch' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5">
            {/* Ficha Legal Obligatoria Decreto Supremo N° 6 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
                <FileCheck2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm dark:text-white">
                    Identificación Legal del Proveedor
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Información obligatoria Art. 10 Reglamento Comercio Electrónico
                  </p>
                </div>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="text-slate-400 font-semibold">Razón Social</dt>
                  <dd className="font-bold text-slate-900 dark:text-white">{currentPyme.razonSocial}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">RUT Rol Único Tributario</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white">
                    {currentPyme.rutEmpresa}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Giro Comercial SII</dt>
                  <dd className="text-slate-700 dark:text-slate-300">{currentPyme.giroComercial}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-semibold">Domicilio Legal</dt>
                  <dd className="text-slate-700 dark:text-slate-300">
                    {currentPyme.address}, {currentPyme.city}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Tarjeta de Representante y Contacto */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
                <div
                  className="h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-white"
                  style={{ backgroundColor: brandPrimary }}
                >
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm dark:text-white">
                    {currentPyme.branchManagerName}
                  </h3>
                  <p className="text-xs font-semibold" style={{ color: brandPrimary }}>
                    {currentPyme.branchManagerRole || 'Representante Comercial de Sede'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">
                      Horario de Atención:
                    </span>
                    <span>{currentPyme.branchHours}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">
                      Teléfono Directo:
                    </span>
                    <span>{currentPyme.branchManagerPhone}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {currentPyme.branchManagerPhone && (
                  <a
                    href={`https://wa.me/${cleanPhoneForWhatsApp(currentPyme.branchManagerPhone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Contactar por WhatsApp
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => openLegalModal('claims')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <Building2 className="h-4 w-4 text-indigo-500" />
                  Ingresar Solicitud de Postventa / Garantía
                </button>
              </div>
            </div>
          </div>

          {/* Mapa Interactivo */}
          <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  Ubicación Oficial de {currentPyme.businessName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentPyme.address} • {currentPyme.city}
                </p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodedMapLocation}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition dark:bg-indigo-950/70 dark:text-indigo-300"
              >
                <span>Abrir en Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="h-80 sm:h-96 md:h-115 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
              <iframe
                title={`Ubicación de ${currentPyme.businessName}`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodedMapLocation}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />
            </div>
          </div>
        </div>
      )}

      {/* BARRA FLOTANTE MÓVIL DE CONVERSIÓN CUANDO HAY PRODUCTOS EN EL CARRITO */}
      {activeTab === 'catalog' && totalCartCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-30 lg:hidden">
          <a
            href="#checkout-panel"
            className="flex items-center justify-between rounded-2xl px-5 py-3.5 text-white shadow-2xl border border-white/15"
            style={{
              background: `linear-gradient(135deg, ${brandPrimary}, #0f172a)`,
            }}
          >
            <div className="flex items-center gap-2.5">
              <ShoppingCart className="h-5 w-5 text-emerald-400 dark:text-white" />
              <div>
                <p className="text-xs font-extrabold">{totalCartCount} producto(s) en tu pedido</p>
                <p className="text-[10px] text-slate-300 dark:text-indigo-100">
                  IVA incluido · Emitir Boleta o Factura
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-black text-slate-950">
              Pagar {formatCLP(totalAmount)}
            </span>
          </a>
        </div>
      )}

      {/* =====================================================================
          MODAL DETALLE DE PRODUCTO, DESGLOSE LEGAL Y RESEÑAS VERIFICADAS
         ===================================================================== */}
      {inspectingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="relative my-6 w-full max-w-3xl rounded-3xl bg-white p-5 sm:p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto dark:border dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setInspectingProduct(null)}
              className="absolute top-4 right-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid gap-6 md:grid-cols-2 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="overflow-hidden rounded-2xl bg-slate-100 border border-slate-200 h-56 sm:h-64 md:h-full dark:border-slate-800 dark:bg-slate-800">
                <img
                  src={inspectingProduct.imageUrl}
                  alt={inspectingProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pr-8">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      SKU: {inspectingProduct.sku}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${inspectingProduct.stock > 0
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        }`}
                    >
                      {inspectingProduct.stock > 0
                        ? `${inspectingProduct.stock} disponibles`
                        : 'Agotado'}
                    </span>
                  </div>

                  <h2 className="mt-2 text-xl font-black text-slate-900 dark:text-white">
                    {inspectingProduct.name}
                  </h2>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s <= Math.round(inspectingAverageRating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                            }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {inspectingAverageRating} / 5
                    </span>
                    <span className="text-xs text-slate-400">
                      ({inspectingReviews.length} opiniones)
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {inspectingProduct.description}
                  </p>

                  {/* Ficha informativa SERNAC */}
                  <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3 text-[11px] space-y-1 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
                    <p>
                      <strong>Garantía Legal:</strong> {inspectingProduct.warrantyMonths || 6} meses
                      (Ley N° 21.398).
                    </p>
                    <p>
                      <strong>Vendido por:</strong> {currentPyme.razonSocial} (RUT{' '}
                      {currentPyme.rutEmpresa}).
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Precio Final (IVA incl.)
                      </span>
                      <div className="flex items-baseline gap-2">
                        {inspectingProduct.compareAtPrice &&
                          inspectingProduct.compareAtPrice > inspectingProduct.price && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatCLP(inspectingProduct.compareAtPrice)}
                            </span>
                          )}
                        <span className="text-2xl font-black text-slate-900 dark:text-white">
                          {formatCLP(inspectingProduct.price)}
                        </span>
                      </div>
                    </div>
                    <p className="text-right text-[10px] text-slate-400">
                      Neto: {formatCLP(calculateChileanTax(inspectingProduct.price).net)} + IVA:{' '}
                      {formatCLP(calculateChileanTax(inspectingProduct.price).iva)}
                    </p>
                  </div>

                  <button
                    onClick={() => addToCart(inspectingProduct.id, inspectingProduct.stock)}
                    disabled={inspectingProduct.stock === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 disabled:bg-slate-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-600 cursor-pointer"
                    style={
                      inspectingProduct.stock > 0
                        ? { backgroundColor: currentPyme.accentColor }
                        : undefined
                    }
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {cart[inspectingProduct.id]
                      ? `En tu pedido (${cart[inspectingProduct.id]}) · Agregar otro`
                      : 'Agregar al Pedido'}
                  </button>
                </div>
              </div>
            </div>

            {/* Reseñas */}
            <div className="mt-6 space-y-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Opiniones Verificadas de Compradores
              </h3>

              <form
                onSubmit={handleAddReviewSubmit}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/50"
              >
                {/* Campo Antispam Honeypot invisible para humanos */}
                <input
                  type="text"
                  name="website_url_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honeypotTrap}
                  onChange={(e) => setHoneypotTrap(e.target.value)}
                  className="hidden"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Tu Nombre
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={currentUser?.name || 'Ej: Carolina Muñoz'}
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Evaluación
                    </label>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 hover:scale-110 transition cursor-pointer"
                        >
                          <Star
                            className={`h-5 w-5 ${star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                              }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <textarea
                  required
                  rows={2}
                  placeholder="Comparte tu experiencia con el producto y el despacho..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <div className="flex items-center justify-between">
                  {reviewSent && (
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      ✓ Opinión registrada
                    </span>
                  )}
                  <button
                    type="submit"
                    className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-indigo-600 cursor-pointer"
                  >
                    Publicar Opinión
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {inspectingReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-100 bg-white p-3.5 space-y-1 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {rev.author}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded dark:bg-emerald-950/60 dark:text-emerald-300">
                          Compra Verificada
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">{rev.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
