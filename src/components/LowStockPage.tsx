import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah } from '../utils/format';
import { PageHeader } from './PageHeader';

interface LowStockPageProps {
  lowStockProducts: Product[];
  threshold: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onRestock: (productId: string, addQty: number) => void;
}

export const LowStockPage: React.FC<LowStockPageProps> = ({
  lowStockProducts,
  threshold,
  onOpenSidebar,
  onBackToCashier,
  onRestock,
}) => {
  const [customQty, setCustomQty] = useState<Record<string, number>>({});

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Low Stock Alerts"
        subtitle={`Items with stock ≤ ${threshold} (editable in Store Settings)`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockProducts.length}
      />

      <main className="flex-1 p-3 sm:p-5">
        {lowStockProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-16 text-center shadow-xs">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <h2 className="mt-3 text-lg font-bold text-stone-800">All Stock Levels Healthy</h2>
            <p className="mt-1 text-sm text-stone-500">
              No products are at or below {threshold} units.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-red-700 text-xs font-bold uppercase tracking-wider text-white">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3 text-right">Cost Price</th>
                  <th className="px-4 py-3 text-center">Current Stock</th>
                  <th className="px-4 py-3 text-center">Fast Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {lowStockProducts.map((p) => {
                  const qtyToAdd = customQty[p.id] ?? 10;
                  return (
                    <tr key={p.id} className="hover:bg-red-50/40">
                      <td className="px-4 py-3 font-mono text-xs text-stone-600">{p.code}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-bold text-stone-900">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                          <span>{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-stone-600">
                        {formatRupiah(p.costPrice)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-0.5 text-xs font-extrabold text-red-700">
                          {p.stock} {p.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min={1}
                            value={qtyToAdd}
                            onChange={(e) =>
                              setCustomQty({
                                ...customQty,
                                [p.id]: Math.max(1, Number(e.target.value)),
                              })
                            }
                            className="h-9 w-16 rounded-lg border border-stone-300 px-2 text-center text-xs font-bold focus:border-[#6D7A32] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onRestock(p.id, qtyToAdd)}
                            className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#6D7A32] px-3 text-xs font-bold text-white hover:bg-[#5A6528] active:scale-95"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add Stock</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};
