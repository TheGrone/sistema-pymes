import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit2,
  ImagePlus,
  Minus,
  Package,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import type { Product } from '../../types/erp';
import { compressImageFile, formatCLP, generateSku } from '../../utils/formatters';

export const InventoryManager: React.FC = () => {
  const {
    currentPyme,
    pymeCategories,
    pymeProducts,
    addCategory,
    saveProduct,
    deleteProduct,
    adjustStock,
  } = useTenant();

  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#4f46e5');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [form, setForm] = useState<Omit<Product, 'id' | 'pymeId'>>({
    categoryId: '',
    sku: '',
    name: '',
    description: '',
    price: 0,
    compareAtPrice: undefined,
    stock: 10,
    minStock: 3,
    imageUrl: '',
    featured: false,
    active: true,
    warrantyMonths: 6,
  });

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return pymeProducts.filter((p) => {
      if (selectedCat !== 'ALL' && p.categoryId !== selectedCat) return false;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [pymeProducts, selectedCat, search]);

  const inventoryMetrics = useMemo(() => {
    const totalUnits = pymeProducts.reduce((acc, p) => acc + p.stock, 0);
    const totalValuation = pymeProducts.reduce((acc, p) => acc + p.price * p.stock, 0);
    const lowStockCount = pymeProducts.filter((p) => p.stock <= p.minStock).length;
    return { totalUnits, totalValuation, lowStockCount };
  }, [pymeProducts]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName, newCatColor);
    setNewCatName('');
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setForm({
      categoryId: pymeCategories[0]?.id ?? '',
      sku: generateSku(currentPyme.businessName),
      name: '',
      description: '',
      price: 9990,
      compareAtPrice: 12990,
      stock: 10,
      minStock: 3,
      imageUrl: '',
      featured: true,
      active: true,
      warrantyMonths: 6,
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setForm({
      categoryId: product.categoryId,
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      stock: product.stock,
      minStock: product.minStock,
      imageUrl: product.imageUrl,
      featured: product.featured,
      active: product.active,
      warrantyMonths: product.warrantyMonths || 6,
    });
    setIsProductModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingPhoto(true);
      const compressedDataUrl = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
    } catch {
      alert('No se pudo procesar la imagen seleccionada.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackImg =
      form.imageUrl ||
      `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="${currentPyme.accentColor}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="24">${form.name}</text></svg>`
      )}`;

    saveProduct({ ...form, imageUrl: fallbackImg }, editingProduct?.id);
    setIsProductModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* KPIs de Inventario */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Valorización Stock</span>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCLP(inventoryMetrics.totalValuation)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Unidades Totales</span>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {inventoryMetrics.totalUnits} <span className="text-xs font-normal text-slate-400">unid.</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Alertas Stock Bajo</span>
          <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">{inventoryMetrics.lowStockCount}</p>
        </div>
      </div>

      {/* Gestor Rápido de Categorías */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Tag className="h-3.5 w-3.5" /> Categorías:
            </span>
            <button
              onClick={() => setSelectedCat('ALL')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                selectedCat === 'ALL'
                  ? 'bg-slate-900 text-white dark:bg-slate-800 dark:border dark:border-slate-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              Todas ({pymeProducts.length})
            </button>
            {pymeCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  selectedCat === cat.id
                    ? 'text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
                style={selectedCat === cat.id ? { backgroundColor: cat.color } : undefined}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: selectedCat === cat.id ? '#fff' : cat.color }}
                />
                {cat.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddCategory} className="flex items-center gap-2">
            <input
              type="color"
              value={newCatColor}
              onChange={(e) => setNewCatColor(e.target.value)}
              className="h-8 w-8 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
              title="Color de categoría"
            />
            <input
              type="text"
              placeholder="Nueva categoría..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-36 sm:w-40 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 shrink-0"
            >
              + Categoría
            </button>
          </form>
        </div>
      </div>

      {/* Buscador y Botón Agregar Producto */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar producto por nombre, SKU o descripción..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <button
          onClick={openCreateProduct}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition"
        >
          <Plus className="h-4 w-4" />
          Agregar Producto
        </button>
      </div>

      {/* Grid Responsivo de Productos */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <Package className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">No hay productos en esta vista</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Agrega tu primer producto con foto y precio.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((prod) => {
            const category = pymeCategories.find((c) => c.id === prod.categoryId);
            const isLowStock = prod.stock <= prod.minStock;

            return (
              <div
                key={prod.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-slate-900/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {prod.sku}
                    </span>
                    {category && (
                      <span
                        className="absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
                        style={{ backgroundColor: category.color }}
                      >
                        {category.name}
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{prod.name}</h3>
                      <span className="text-base font-extrabold text-indigo-700 dark:text-indigo-400">
                        {formatCLP(prod.price)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">{prod.description}</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between">
                    {/* Control Rápido de Stock */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjustStock(prod.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        className={`min-w-[3.5rem] text-center text-xs font-bold ${
                          isLowStock ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {prod.stock} un.
                      </span>
                      <button
                        onClick={() => adjustStock(prod.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {isLowStock && (
                        <span title="Stock bajo el mínimo">
                          <AlertTriangle className="h-4 w-4 text-rose-500" />
                        </span>
                      )}
                    </div>

                    {/* Editar / Eliminar */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditProduct(prod)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                        title="Editar producto"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(prod.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                        title="Eliminar producto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Producto con Subida de Foto */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="my-6 w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingProduct ? 'Editar Producto' : 'Nuevo Producto en Catálogo'}
              </h2>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              {/* Subida de Foto + Vista Previa */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Fotografía del Producto
                </label>
                <div className="mt-1.5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    {form.imageUrl ? (
                      <img
                        src={form.imageUrl}
                        alt="Vista previa"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                      <ImagePlus className="h-4 w-4" />
                      {uploadingPhoto ? 'Procesando foto...' : 'Subir foto desde equipo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      placeholder="O pega una URL de imagen (https://...)"
                      value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Nombre</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Categoría</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {pymeCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Descripción</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Precio Venta IVA Incluido (CLP)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Precio Antes / Referencia (Oferta)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Opcional para mostrar % dcto"
                    value={form.compareAtPrice ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Stock Actual</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Garantía (Meses)</label>
                  <input
                    required
                    type="number"
                    min={6}
                    value={form.warrantyMonths ?? 6}
                    onChange={(e) => setForm({ ...form, warrantyMonths: Math.max(6, Number(e.target.value)) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">SKU</label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span>Destacar en vitrina con sello "🔥 Más Vendido"</span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
