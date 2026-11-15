import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { Product } from '../../types/erp';
import { formatCLP } from '../../utils/formatters';

export const PublicCatalog: React.FC = () => {
  const {
    currentPyme,
    pymeCategories,
    pymeProducts,
    pymePayments,
    pymeReviews,
    addReview,
    processStoreCheckout,
  } = useTenant();

  const [activeTab, setActiveTab] = useState<'catalog' | 'branch'>('catalog');
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');
  const [orderConfirmed, setOrderConfirmed] = useState<boolean>(false);

  // Modal de Detalle de Producto y Reseñas
  const [inspectingProduct, setInspectingProduct] = useState<Product | null>(null);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSent, setReviewSent] = useState(false);

  const enabledPayments = useMemo(
    () => pymePayments.filter((pm) => pm.enabled),
    [pymePayments]
  );

  const visibleProducts = useMemo(() => {
    const q = search.toLowerCase();
    return pymeProducts.filter((p) => {
      if (!p.active) return false;
      if (selectedCat !== 'ALL' && p.categoryId !== selectedCat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pymeProducts, selectedCat, search]);

  const addToCart = (productId: string, maxStock: number) => {
    setOrderConfirmed(false);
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

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    processStoreCheckout(
      cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
    );
    setCart({});
    setOrderConfirmed(true);
  };

  // Reseñas del producto seleccionado
  const inspectingReviews = useMemo(() => {
    if (!inspectingProduct) return [];
    return pymeReviews.filter((r) => r.productId === inspectingProduct.id);
  }, [pymeReviews, inspectingProduct]);

  const inspectingAverageRating = useMemo(() => {
    if (inspectingReviews.length === 0) return 5;
    const sum = inspectingReviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / inspectingReviews.length).toFixed(1));
  }, [inspectingReviews]);

  const handleAddReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingProduct || !reviewComment.trim()) return;
    addReview(inspectingProduct.id, reviewAuthor, reviewRating, reviewComment);
    setReviewComment('');
    setReviewAuthor('');
    setReviewRating(5);
    setReviewSent(true);
    setTimeout(() => setReviewSent(false), 3000);
  };

  // Cálculo de promedio de calificación por producto
  const getProductRatingInfo = (productId: string) => {
    const revs = pymeReviews.filter((r) => r.productId === productId);
    if (revs.length === 0) return { avg: 5, count: 0 };
    const avg = revs.reduce((a, b) => a + b.rating, 0) / revs.length;
    return { avg: Number(avg.toFixed(1)), count: revs.length };
  };

  const cleanPhoneForWhatsApp = (phone: string) => {
    return phone.replace(/[^\d]/g, '');
  };

  const encodedMapLocation = encodeURIComponent(
    currentPyme.mapQuery || `${currentPyme.address}, ${currentPyme.city}, Chile`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      
      {/* Banner Principal con Logotipo Oficial de la PyME y Datos de Sede */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${currentPyme.accentColor} 0%, #0f172a 100%)`,
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Logo de la PyME */}
            <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl overflow-hidden border-2 border-white/20 bg-white/10 backdrop-blur-md p-1 shadow-md">
              {currentPyme.logoUrl ? (
                <img
                  src={currentPyme.logoUrl}
                  alt={currentPyme.businessName}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center font-black text-2xl text-white rounded-xl"
                  style={{ backgroundColor: currentPyme.accentColor }}
                >
                  {currentPyme.businessName.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold backdrop-blur-xs">
                <span>Vitrina Oficial</span>
                <span>•</span>
                <span>{currentPyme.city}</span>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
                {currentPyme.businessName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-xl">
                {currentPyme.rubro}
              </p>
            </div>
          </div>

          {/* Acceso Rápido a Sede y Encargado */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('branch')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs hover:bg-white/25 transition"
            >
              <MapPin className="h-4 w-4 text-white" />
              <span>Sede: {currentPyme.address.split(',')[0]}</span>
            </button>

            {currentPyme.branchManagerPhone && (
              <a
                href={`https://wa.me/${cleanPhoneForWhatsApp(
                  currentPyme.branchManagerPhone
                )}?text=${encodeURIComponent(
                  `Hola, me comunico desde la vitrina online de ${currentPyme.businessName} para una consulta.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp: {currentPyme.branchManagerName.split(' ')[0]}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Navegación de la Vitrina para Clientes */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'catalog'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            Catálogo y Productos ({pymeProducts.filter((p) => p.active).length})
          </button>

          <button
            onClick={() => setActiveTab('branch')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'branch'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <MapPin className="h-4 w-4" />
            Nuestra Sede y Ubicación en Mapa
          </button>
        </div>

        {totalCartCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
            <ShoppingCart className="h-4 w-4" />
            <span>{totalCartCount} en carrito</span>
            <span>•</span>
            <span>{formatCLP(totalAmount)}</span>
          </div>
        )}
      </div>

      {/* PESTAÑA 1: CATÁLOGO DE PRODUCTOS ORIENTADO A CLIENTES */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Filtros por Categoría y Buscador */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedCat('ALL')}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedCat === 'ALL'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Todos los productos
              </button>

              {pymeCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedCat === cat.id
                      ? 'text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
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

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o descripción..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Grid de Productos para Clientes */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              {visibleProducts.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    No se encontraron productos en esta categoría
                  </p>
                  <p className="text-xs text-slate-500">Prueba con otro término de búsqueda.</p>
                </div>
              ) : (
                visibleProducts.map((prod) => {
                  const category = pymeCategories.find((c) => c.id === prod.categoryId);
                  const ratingInfo = getProductRatingInfo(prod.id);
                  const isAvailable = prod.stock > 0;

                  return (
                    <div
                      key={prod.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md hover:border-slate-300"
                    >
                      <div>
                        {/* Fotografía con Badges */}
                        <div
                          onClick={() => setInspectingProduct(prod)}
                          className="relative h-48 w-full cursor-pointer overflow-hidden bg-slate-100"
                        >
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />

                          {category && (
                            <span
                              className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
                              style={{ backgroundColor: category.color }}
                            >
                              {category.name}
                            </span>
                          )}

                          <span className="absolute bottom-3 right-3 rounded-lg bg-slate-900/80 px-2 py-0.5 text-[10px] font-mono text-white backdrop-blur-xs">
                            {prod.sku}
                          </span>
                        </div>

                        {/* Contenido Comercial */}
                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            {/* Calificación por Estrellas */}
                            <div
                              onClick={() => setInspectingProduct(prod)}
                              className="flex items-center gap-1 cursor-pointer"
                              title="Ver opiniones de otros clientes"
                            >
                              <div className="flex text-amber-400">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-3.5 w-3.5 ${
                                      s <= Math.round(ratingInfo.avg)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-200'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs font-bold text-slate-700">
                                {ratingInfo.avg}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                ({ratingInfo.count})
                              </span>
                            </div>

                            {/* Disponibilidad para el Cliente */}
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isAvailable
                                  ? prod.stock <= prod.minStock
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isAvailable
                                ? prod.stock <= prod.minStock
                                  ? 'Últimas unidades'
                                  : 'En Stock'
                                : 'Agotado'}
                            </span>
                          </div>

                          <h2
                            onClick={() => setInspectingProduct(prod)}
                            className="font-bold text-slate-900 cursor-pointer hover:text-indigo-600 transition text-base"
                          >
                            {prod.name}
                          </h2>

                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {prod.description}
                          </p>

                          <div className="pt-1">
                            <span className="text-xl font-extrabold text-slate-900">
                              {formatCLP(prod.price)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Botones de Acción */}
                      <div className="border-t border-slate-100 bg-slate-50/50 p-3 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setInspectingProduct(prod)}
                          className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition"
                        >
                          Ver Detalles & Reseñas
                        </button>

                        <button
                          onClick={() => addToCart(prod.id, prod.stock)}
                          disabled={!isAvailable}
                          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:bg-slate-300 disabled:cursor-not-allowed"
                          style={isAvailable ? { backgroundColor: currentPyme.accentColor } : undefined}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Agregar</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Carrito de Compra y Medios de Pago */}
            <div className="h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-slate-700" />
                  <h2 className="text-base font-bold text-slate-900">Tu Pedido</h2>
                </div>
                {cartItems.length > 0 && (
                  <button
                    onClick={() => setCart({})}
                    className="text-xs font-semibold text-slate-400 hover:text-rose-600"
                  >
                    Vaciar
                  </button>
                )}
              </div>

              {orderConfirmed && (
                <div className="rounded-2xl bg-emerald-50 p-3.5 text-xs text-emerald-900 border border-emerald-200">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold">¡Pedido recibido con éxito!</p>
                      <p className="mt-0.5 text-[11px] text-emerald-700">
                        El stock fue descontado y se notificó a{' '}
                        <strong>{currentPyme.branchManagerName}</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {cartItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <ShoppingCart className="mx-auto h-8 w-8 text-slate-200 mb-1" />
                  Selecciona productos para armar tu pedido.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="divide-y divide-slate-100">
                    {cartItems.map(({ product, quantity }) => (
                      <div key={product.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">{product.name}</p>
                          <p className="text-[11px] text-slate-500 font-medium">
                            {formatCLP(product.price)} c/u
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="h-6 w-6 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold text-slate-800">
                            {quantity}
                          </span>
                          <button
                            onClick={() => addToCart(product.id, product.stock)}
                            className="h-6 w-6 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-bold text-slate-900 min-w-16 text-right">
                          {formatCLP(product.price * quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-base font-extrabold text-slate-900">
                    <span>Total a Pagar</span>
                    <span>{formatCLP(totalAmount)}</span>
                  </div>
                </div>
              )}

              {/* Medios de Pago Aceptados por esta PyME */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <CreditCard className="h-4 w-4" />
                  Medios de Pago Habilitados
                </p>

                {enabledPayments.length === 0 ? (
                  <p className="text-xs text-slate-400">Coordinación de pago directa con la tienda.</p>
                ) : (
                  enabledPayments.map((pm) => (
                    <label
                      key={pm.id}
                      className={`block cursor-pointer rounded-2xl border p-2.5 text-xs transition ${
                        selectedPaymentId === pm.id
                          ? 'border-indigo-600 bg-indigo-50/50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={selectedPaymentId === pm.id}
                          onChange={() => setSelectedPaymentId(pm.id)}
                        />
                        {pm.name}
                      </div>
                      <p className="mt-1 pl-5 text-[11px] text-slate-500 leading-relaxed">
                        {pm.instructions}
                      </p>
                    </label>
                  ))
                )}
              </div>

              <button
                onClick={handleCheckout}
                disabled={cartItems.length === 0}
                className="w-full rounded-xl bg-slate-900 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800 transition disabled:bg-slate-200 disabled:text-slate-400"
              >
                Confirmar Compra
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 2: SEDE FÍSICA, CONTACTO DEL ENCARGADO Y MAPA INTERACTIVO */}
      {activeTab === 'branch' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Tarjeta de Encargado de Sede y Horarios */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-lg">
                    <UserCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {currentPyme.branchManagerName}
                    </h3>
                    <p className="text-xs text-indigo-600 font-semibold">
                      {currentPyme.branchManagerRole || 'Encargado(a) de Sede'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block">Dirección de Sede:</span>
                      <span>{currentPyme.address}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block">Horario de Atención:</span>
                      <span>{currentPyme.branchHours}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block">Teléfono Directo:</span>
                      <span>{currentPyme.branchManagerPhone}</span>
                    </div>
                  </div>
                </div>

                {/* Botones de contacto directo */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {currentPyme.branchManagerPhone && (
                    <a
                      href={`https://wa.me/${cleanPhoneForWhatsApp(
                        currentPyme.branchManagerPhone
                      )}?text=${encodeURIComponent(
                        `Hola ${currentPyme.branchManagerName}, me comunico desde la página web de ${currentPyme.businessName} para una consulta.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contactar por WhatsApp
                    </a>
                  )}

                  <a
                    href={`tel:${currentPyme.branchManagerPhone}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Phone className="h-4 w-4" />
                    Llamar al Encargado
                  </a>
                </div>
              </div>

              {/* Tarjeta de Información Corporativa */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm text-xs space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  Atención Presencial y Retiros
                </h4>
                <p className="text-slate-500 leading-relaxed">
                  Puedes retirar tus compras realizadas en la web directamente en nuestra sede.
                  Presenta tu comprobante digital y serás atendido por nuestro equipo.
                </p>
              </div>
            </div>

            {/* Mapa Interactivo a Pantalla Completa */}
            <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-indigo-600" />
                    Ubicación en Mapa de {currentPyme.businessName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {currentPyme.address} • {currentPyme.city}
                  </p>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodedMapLocation}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
                >
                  <span>Cómo Llegar (Google Maps)</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Iframe Interactivo */}
              <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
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
        </div>
      )}

      {/* MODAL: DETALLE DEL PRODUCTO Y RESEÑAS DE OTROS CLIENTES */}
      {inspectingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative my-8 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            {/* Botón Cerrar */}
            <button
              onClick={() => setInspectingProduct(null)}
              className="absolute top-5 right-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Ficha Principal del Producto */}
            <div className="grid gap-6 md:grid-cols-2 pb-6 border-b border-slate-100">
              <div className="overflow-hidden rounded-2xl bg-slate-100 border border-slate-200 h-64 md:h-full">
                <img
                  src={inspectingProduct.imageUrl}
                  alt={inspectingProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      SKU: {inspectingProduct.sku}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        inspectingProduct.stock > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {inspectingProduct.stock > 0
                        ? `${inspectingProduct.stock} disponibles en sede`
                        : 'Agotado'}
                    </span>
                  </div>

                  <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                    {inspectingProduct.name}
                  </h2>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= Math.round(inspectingAverageRating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-slate-800">
                      {inspectingAverageRating} de 5
                    </span>
                    <span className="text-xs text-slate-400">
                      ({inspectingReviews.length} opiniones)
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {inspectingProduct.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Precio Unitario</span>
                    <span className="text-2xl font-black text-slate-900">
                      {formatCLP(inspectingProduct.price)}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(inspectingProduct.id, inspectingProduct.stock);
                    }}
                    disabled={inspectingProduct.stock === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:bg-slate-300"
                    style={
                      inspectingProduct.stock > 0
                        ? { backgroundColor: currentPyme.accentColor }
                        : undefined
                    }
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {cart[inspectingProduct.id]
                      ? `En carrito (${cart[inspectingProduct.id]}) - Agregar otro`
                      : 'Agregar al Carrito'}
                  </button>
                </div>
              </div>
            </div>

            {/* SECCIÓN DE RESEÑAS DE CLIENTES */}
            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Reseñas y Experiencias de Clientes
                  </h3>
                  <p className="text-xs text-slate-500">
                    Opiniones verificadas de clientes que han adquirido este producto en{' '}
                    {currentPyme.businessName}.
                  </p>
                </div>
              </div>

              {/* Formulario para publicar una nueva reseña */}
              <form
                onSubmit={handleAddReviewSubmit}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <h4 className="text-xs font-bold text-slate-800">
                  ¿Compraste este producto? Comparte tu opinión
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Tu Nombre o Alias
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ej: Carolina Muñoz"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Calificación
                    </label>
                    <div className="flex items-center gap-1.5 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 hover:scale-110 transition"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-slate-700 ml-1">
                        {reviewRating} de 5 estrellas
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Tu Comentario
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Cuéntanos sobre la calidad, rapidez de entrega o satisfacción con el producto..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between">
                  {reviewSent && (
                    <span className="text-xs font-bold text-emerald-700">
                      ✓ ¡Gracias! Tu reseña ha sido publicada.
                    </span>
                  )}
                  <button
                    type="submit"
                    className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                  >
                    Publicar Reseña
                  </button>
                </div>
              </form>

              {/* Lista de Reseñas Publicadas */}
              <div className="space-y-3">
                {inspectingReviews.length === 0 ? (
                  <p className="text-center py-4 text-xs text-slate-400">
                    Aún no hay reseñas para este producto. ¡Sé el primero en opinar!
                  </p>
                ) : (
                  inspectingReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                            {rev.author.slice(0, 1).toUpperCase()}
                          </div>
                          <span className="font-bold text-xs text-slate-900">{rev.author}</span>
                          <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded">
                            Verificado
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">{rev.createdAt}</span>
                      </div>

                      <div className="flex text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3 w-3 ${
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
