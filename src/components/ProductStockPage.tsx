import React, { useMemo, useState } from 'react';
import { Edit2, PackagePlus, Plus, Search, ShoppingCart, Trash2, X } from 'lucide-react';
import { PRODUCT_UNITS, type Product } from '../types';
import { formatRupiah } from '../utils/format';
import { PageHeader } from './PageHeader';

interface ProductStockPageProps {
  products: Product[];
  lowStockThreshold: number;
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onAddProduct: (data: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, data: Omit<Product, 'id'>) => void;
  onDeleteProduct: (id: string) => void;
  onAddToCashier: (product: Product) => void;
}

const EMPTY_FORM: Omit<Product, 'id'> = {
  code: '',
  name: '',
  costPrice: 0,
  sellingPrice: 0,
  stock: 0,
  unit: 'PCS',
};

export const ProductStockPage: React.FC<ProductStockPageProps> = ({
  products,
  lowStockThreshold,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddToCashier,
}) => {
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY_FORM);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q),
    );
  }, [products, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      code: p.code,
      name: p.name,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      stock: p.stock,
      unit: p.unit,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) return;
    if (editingId) {
      onUpdateProduct(editingId, form);
    } else {
      onAddProduct(form);
    }
    setIsFormOpen(false);
  };

  const handleShortcutCashier = (p: Product) => {
    onAddToCashier(p);
    setAddedBanner(`Added "${p.name}" to Cashier cart`);
    setTimeout(() => setAddedBanner(null), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Product Stock Data"
        subtitle={`${products.length} products in store inventory`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
        rightSlot={
          <button
            type="button"
            onClick={openAdd}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3.5 text-sm font-bold text-stone-900 shadow hover:bg-amber-300 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        }
      />

      <main className="flex-1 p-3 sm:p-5 space-y-4">
        {/* Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product by code, name, or unit..."
              className="h-11 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm font-medium focus:border-[#6D7A32] focus:outline-none focus:ring-2 focus:ring-[#6D7A32]/25"
            />
          </div>
          {addedBanner && (
            <div className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow">
              {addedBanner}
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Code / Barcode</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3 text-right">Cost Price (Modal)</th>
                <th className="px-4 py-3 text-right">Selling Price</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center">Unit</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isLow = p.stock <= lowStockThreshold;
                  return (
                    <tr key={p.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-mono text-xs text-stone-600">{p.code}</td>
                      <td className="px-4 py-3 font-bold text-stone-900">{p.name}</td>
                      <td className="px-4 py-3 text-right text-stone-600">
                        {formatRupiah(p.costPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#48511F]">
                        {formatRupiah(p.sellingPrice)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex min-w-10 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isLow
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700">
                          {p.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            disabled={p.stock <= 0}
                            onClick={() => handleShortcutCashier(p)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#6D7A32] px-2.5 text-xs font-bold text-white hover:bg-[#5A6528] disabled:opacity-40"
                            title="Add to Cashier"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>+ Cashier</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"
                            title="Edit Product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#6D7A32] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <PackagePlus className="h-5 w-5 text-[#FBBF24]" />
                <h2 className="text-base font-bold">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5A6528] hover:bg-[#48511F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Code / Barcode
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. 8998866200011"
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold focus:border-[#6D7A32] focus:outline-none"
                  >
                    {PRODUCT_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                    <option value="SAK">SAK</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Indomie Goreng Spesial"
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Cost Price (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm({ ...form, costPrice: Math.max(0, Number(e.target.value)) })
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Selling Price (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.sellingPrice}
                    onChange={(e) =>
                      setForm({ ...form, sellingPrice: Math.max(0, Number(e.target.value)) })
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Math.max(0, Number(e.target.value)) })
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#6D7A32] px-5 py-2 text-sm font-bold text-white hover:bg-[#5A6528]"
                >
                  {editingId ? 'Save Changes' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
