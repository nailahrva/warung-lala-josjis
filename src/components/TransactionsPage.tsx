import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Printer } from 'lucide-react';
import type { PaymentMethod, StoreSettings, Transaction } from '../types';
import { getPrinterState, printReceiptViaBluetooth } from '../utils/bluetoothPrinter';
import { formatDateTime, formatRupiah } from '../utils/format';
import { PageHeader } from './PageHeader';
import { ReceiptModal } from './ReceiptModal';

interface TransactionsPageProps {
  method: PaymentMethod;
  transactions: Transaction[];
  settings: StoreSettings;
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onMarkDebtPaid?: (id: string) => void;
}

const TITLES: Record<PaymentMethod, { title: string; subtitle: string }> = {
  cash: {
    title: 'Cash Transactions',
    subtitle: 'History of cash payments',
  },
  non_cash: {
    title: 'Non-Cash Transactions',
    subtitle: 'QRIS & Bank Transfer payment history',
  },
  debt: {
    title: 'Debt / Credit Transactions',
    subtitle: 'Customer receivables & paid/unpaid status',
  },
};

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  method,
  transactions,
  settings,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onMarkDebtPaid,
}) => {
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);
  const [reprintMsg, setReprintMsg] = useState<string | null>(null);

  const filtered = useMemo(
    () => transactions.filter((t) => t.paymentMethod === method),
    [transactions, method],
  );

  const totalSum = useMemo(
    () => filtered.reduce((sum, t) => sum + t.totalRevenue, 0),
    [filtered],
  );

  const meta = TITLES[method];

  const handleQuickReprint = async (trx: Transaction) => {
    const state = getPrinterState();
    if (state.connected) {
      try {
        await printReceiptViaBluetooth(trx, settings, 'Admin');
        setReprintMsg(`Struk ${trx.receiptNo} berhasil dicetak ulang.`);
        setTimeout(() => setReprintMsg(null), 2500);
        return;
      } catch {
        // Fallback to modal if Bluetooth fails
      }
    }
    setSelectedTrx(trx);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title={meta.title}
        subtitle={`${filtered.length} transactions • Total ${formatRupiah(totalSum)}`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
      />

      <main className="flex-1 space-y-3 p-3 sm:p-5">
        {reprintMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
            {reprintMsg}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Receipt No</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3 text-center">Items</th>
                <th className="px-4 py-3 text-right">Total</th>
                {method === 'debt' && <th className="px-4 py-3 text-center">Status</th>}
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={method === 'debt' ? 7 : 6} className="py-12 text-center text-stone-400">
                    No {meta.title.toLowerCase()} recorded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((trx) => (
                  <tr key={trx.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-stone-800">
                      {trx.receiptNo}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600">
                      {formatDateTime(trx.date)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-stone-900">
                      {trx.customerName}
                    </td>
                    <td className="px-4 py-3 text-center text-stone-600">
                      {trx.items.reduce((s, i) => s + i.qty, 0)}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#48511F]">
                      {formatRupiah(trx.totalRevenue)}
                    </td>
                    {method === 'debt' && (
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            trx.debtStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {trx.debtStatus === 'paid' ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTrx(trx)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-stone-100 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Receipt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickReprint(trx)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-sky-50 px-2.5 text-xs font-bold text-sky-700 hover:bg-sky-100"
                          title="Cetak Ulang Struk"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Cetak</span>
                        </button>
                        {method === 'debt' && trx.debtStatus === 'unpaid' && onMarkDebtPaid && (
                          <button
                            type="button"
                            onClick={() => onMarkDebtPaid(trx.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark as Paid</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      <ReceiptModal
        transaction={selectedTrx}
        settings={settings}
        onClose={() => setSelectedTrx(null)}
      />
    </div>
  );
};
