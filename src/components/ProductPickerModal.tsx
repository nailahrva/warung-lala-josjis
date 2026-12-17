import React, { useMemo, useState } from 'react';
import { PackagePlus, Search, X } from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah } from '../utils/format';

interface ProductPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const ProductPickerModal: React.FC<ProductPickerModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q),
    );
  }, [products, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between bg-[#6D7A32] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <PackagePlus className="h-5 w-5 text-[#FBBF24]" />
            <h2 className="text-lg font-bold">Search & Add Product</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5A6528] text-white hover:bg-[#48511F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="border-b border-stone-200 bg-[#F5F5F4] p-3 sm:p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product name or barcode..."
              className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-stone-900 focus:border-[#6D7A32] focus:outline-none focus:ring-2 focus:ring-[#6D7A32]/25"
            />
          </div>
        </div>

        {/* Product List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-stone-500">
              No products matching &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filtered.map((product) => {
                const outOfStock = product.stock <= 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                      outOfStock
                        ? 'cursor-not-allowed border-stone-200 bg-stone-100 opacity-60'
                        : 'border-stone-200 bg-white hover:border-[#6D7A32] hover:bg-[#6D7A32]/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-stone-900">
                        {product.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-mono">{product.code}</span>
                        <span>•</span>
                        <span
                          className={`font-semibold ${
                            product.stock <= 10 ? 'text-red-600' : 'text-emerald-700'
                          }`}
                        >
                          Stock: {product.stock} {product.unit}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-sm font-extrabold text-[#48511F]">
                        {formatRupiah(product.sellingPrice)}
                      </div>
                      <span className="mt-1 inline-block rounded-lg bg-[#6D7A32] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        + Add
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
