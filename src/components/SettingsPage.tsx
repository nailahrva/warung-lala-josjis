import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Save, Settings } from 'lucide-react';
import type { StoreSettings } from '../types';
import { PageHeader } from './PageHeader';

interface SettingsPageProps {
  settings: StoreSettings;
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onUpdateSettings: (next: StoreSettings) => void;
  onResetDemoData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onUpdateSettings,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<StoreSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.storeName.trim()) return;
    onUpdateSettings({
      storeName: form.storeName.trim(),
      addressPhone: form.addressPhone.trim(),
      lowStockThreshold: Math.max(0, Number(form.lowStockThreshold) || 0),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Store Settings"
        subtitle="Customize store name, receipt info, and low stock warning threshold"
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
      />

      <main className="flex-1 p-3 sm:p-5">
        <div className="mx-auto max-w-xl space-y-5">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3 text-base font-bold text-stone-800">
              <Settings className="h-5 w-5 text-[#6D7A32]" />
              <span>Store Profile & Threshold</span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                Store Name
              </label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="TOKO LALA"
                className="h-11 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] px-3 text-sm font-bold text-stone-900 focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone-400">
                Displayed in the Cashier header, sidebar, and printed receipts.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                Address & Phone (for Receipts)
              </label>
              <textarea
                rows={2}
                value={form.addressPhone}
                onChange={(e) => setForm({ ...form, addressPhone: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-[#F5F5F4] p-3 text-sm text-stone-900 focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-stone-600">
                Low Stock Warning Threshold
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Math.max(0, Number(e.target.value)) })
                }
                className="h-11 w-40 rounded-xl border border-stone-300 bg-[#F5F5F4] px-3 text-sm font-bold text-stone-900 focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone-400">
                Products with stock ≤ this number appear in Low Stock Alerts.
              </p>
            </div>

            {savedBanner && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                <span>Settings saved locally!</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#6D7A32] text-sm font-bold text-white shadow hover:bg-[#5A6528] active:scale-[0.99]"
              >
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </button>
            </div>
          </form>

          {/* Reset Demo Data */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <div>
              <div className="text-sm font-bold text-stone-800">Reset Demo Data</div>
              <div className="text-xs text-stone-500">
                Restore initial sample products, transactions, expenses, suppliers & members.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setForm({
                  storeName: 'TOKO LALA',
                  addressPhone: 'Jl. Melati No. 18, Pasar Baru • Telp/WA: 0812-3456-7890',
                  lowStockThreshold: 10,
                });
                setSavedBanner(true);
                setTimeout(() => setSavedBanner(false), 2500);
              }}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
