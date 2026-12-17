import React, { useState } from 'react';
import { Edit2, MessageCircle, Plus, Trash2, Truck, X } from 'lucide-react';
import type { Supplier } from '../types';
import { PageHeader } from './PageHeader';

interface SuppliersPageProps {
  suppliers: Supplier[];
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onAddSupplier: (data: Omit<Supplier, 'id'>) => void;
  onUpdateSupplier: (id: string, data: Omit<Supplier, 'id'>) => void;
  onDeleteSupplier: (id: string) => void;
}

const EMPTY_SUPPLIER: Omit<Supplier, 'id'> = {
  name: '',
  category: '',
  phone: '',
};

export const SuppliersPage: React.FC<SuppliersPageProps> = ({
  suppliers,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Supplier, 'id'>>(EMPTY_SUPPLIER);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_SUPPLIER);
    setIsFormOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditingId(s.id);
    setForm({ name: s.name, category: s.category, phone: s.phone });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      onUpdateSupplier(editingId, form);
    } else {
      onAddSupplier(form);
    }
    setIsFormOpen(false);
  };

  const toWhatsAppUrl = (phone: string) => {
    const digits = phone.replace(/[^\d]/g, '');
    const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Supplier Data"
        subtitle={`${suppliers.length} wholesale suppliers`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
        rightSlot={
          <button
            type="button"
            onClick={openAdd}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3.5 text-sm font-bold text-stone-900 shadow hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" />
            <span>Add Supplier</span>
          </button>
        }
      />

      <main className="flex-1 p-3 sm:p-5">
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Supplier Name</th>
                <th className="px-4 py-3">Product Category</th>
                <th className="px-4 py-3">Phone / WhatsApp</th>
                <th className="w-36 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-stone-400">
                    No suppliers added yet.
                  </td>
                </tr>
              ) : (
                suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 font-bold text-stone-900">{s.name}</td>
                    <td className="px-4 py-3 text-stone-600">{s.category}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-stone-800">
                      {s.phone}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={toWhatsAppUrl(s.phone)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          title="Chat on WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSupplier(s.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#6D7A32] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#FBBF24]" />
                <h2 className="text-base font-bold">
                  {editingId ? 'Edit Supplier' : 'Add Supplier'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5A6528]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Supplier Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Product Category
                </label>
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Beverages & Snacks"
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. 0812-3456-7890"
                  className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm focus:border-[#6D7A32] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#6D7A32] px-5 py-2 text-sm font-bold text-white hover:bg-[#5A6528]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
