import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bluetooth,
  BluetoothConnected,
  CheckCircle2,
  Printer,
  RotateCcw,
  Save,
  Settings,
} from 'lucide-react';
import type { StoreSettings, Transaction } from '../types';
import {
  connectBluetoothPrinter,
  disconnectBluetoothPrinter,
  getPrinterState,
  printReceiptViaBluetooth,
  subscribePrinterState,
  type PrinterConnectionState,
} from '../utils/bluetoothPrinter';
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

  const [printerState, setPrinterState] = useState<PrinterConnectionState>(() =>
    getPrinterState(),
  );
  const [printerLoading, setPrinterLoading] = useState(false);
  const [printerMessage, setPrinterMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => subscribePrinterState(setPrinterState), []);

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

  const handleConnectPrinter = async () => {
    setPrinterMessage(null);
    setPrinterLoading(true);
    try {
      const state = await connectBluetoothPrinter();
      setPrinterMessage({
        type: 'success',
        text: `Terhubung ke ${state.deviceName || 'Printer Bluetooth'}.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menghubungkan printer Bluetooth.';
      setPrinterMessage({ type: 'error', text: msg });
    } finally {
      setPrinterLoading(false);
    }
  };

  const handleTestPrint = async () => {
    setPrinterMessage(null);
    setPrinterLoading(true);
    try {
      const sampleTrx: Transaction = {
        id: 'test-print',
        receiptNo: 'TEST-PRINT-001',
        date: new Date().toISOString(),
        customerId: 'general',
        customerName: 'General Customer',
        paymentMethod: 'cash',
        debtStatus: 'paid',
        items: [
          {
            productId: 'sample',
            code: '0001',
            name: 'Tes Cetak Struk',
            costPrice: 1000,
            sellingPrice: 2000,
            qty: 1,
            unit: 'PCS',
            discount: 0,
            lineTotal: 2000,
          },
        ],
        totalRevenue: 2000,
        totalCost: 1000,
        paidAmount: 5000,
        changeAmount: 3000,
      };
      await printReceiptViaBluetooth(sampleTrx, form);
      setPrinterMessage({ type: 'success', text: 'Tes cetak berhasil dikirim ke printer.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mencetak tes struk.';
      setPrinterMessage({ type: 'error', text: msg });
    } finally {
      setPrinterLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Store Settings"
        subtitle="Customize store name, receipt info, Bluetooth printer & low stock threshold"
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
      />

      <main className="flex-1 p-3 sm:p-5">
        <div className="mx-auto max-w-xl space-y-5">
          {/* Bluetooth Thermal Printer Card */}
          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-base font-bold text-stone-800">
                {printerState.connected ? (
                  <BluetoothConnected className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Bluetooth className="h-5 w-5 text-sky-600" />
                )}
                <span>Printer Thermal Bluetooth (58mm/80mm)</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  printerState.connected
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {printerState.connected ? 'Terhubung' : 'Belum Terhubung'}
              </span>
            </div>

            {!printerState.supported && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Browser ini tidak mendukung Web Bluetooth API. Gunakan{' '}
                  <strong>Google Chrome</strong> di Android/Desktop (HTTPS) untuk cetak langsung
                  ke printer BLE, atau gunakan tombol <strong>Print Browser</strong> saat cetak
                  struk.
                </span>
              </div>
            )}

            {printerState.connected && (
              <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                Perangkat aktif: <span className="font-bold">{printerState.deviceName}</span>
              </div>
            )}

            {printerMessage && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  printerMessage.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {printerMessage.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{printerMessage.text}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={printerLoading}
                onClick={handleConnectPrinter}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-bold text-white shadow hover:bg-sky-700 active:scale-[0.99] disabled:opacity-60"
              >
                <Bluetooth className="h-4 w-4" />
                <span>
                  {printerLoading
                    ? 'Menghubungkan...'
                    : printerState.connected
                      ? 'Ganti Printer'
                      : 'Hubungkan Printer'}
                </span>
              </button>

              {printerState.connected && (
                <>
                  <button
                    type="button"
                    disabled={printerLoading}
                    onClick={handleTestPrint}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#6D7A32] px-4 text-sm font-bold text-white hover:bg-[#5A6528] disabled:opacity-60"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Tes Cetak</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      disconnectBluetoothPrinter();
                      setPrinterMessage(null);
                    }}
                    className="flex h-11 items-center justify-center rounded-xl border border-stone-300 px-3.5 text-xs font-bold text-stone-700 hover:bg-stone-100"
                  >
                    Putuskan
                  </button>
                </>
              )}
            </div>
          </div>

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
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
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
