import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import type { StoreSettings, Transaction } from '../types';
import { formatDateTime, formatRupiah } from '../utils/format';

interface ReceiptModalProps {
  transaction: Transaction | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  settings,
  onClose,
}) => {
  if (!transaction) return null;

  const methodLabel =
    transaction.paymentMethod === 'cash'
      ? 'CASH'
      : transaction.paymentMethod === 'non_cash'
        ? 'NON-CASH (QRIS / TRANSFER)'
        : 'DEBT / CREDIT';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#6D7A32] px-5 py-3.5 text-white no-print">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#FBBF24]" />
            <span className="font-bold">Transaction Completed</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5A6528] hover:bg-[#48511F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-stone-800">
          <div className="border-b border-dashed border-stone-300 pb-3 text-center">
            <div className="text-base font-extrabold tracking-wide text-stone-900">
              {settings.storeName}
            </div>
            <div className="mt-0.5 text-[11px] text-stone-500">
              {settings.addressPhone}
            </div>
          </div>

          <div className="space-y-1 border-b border-dashed border-stone-300 py-3">
            <div className="flex justify-between">
              <span>Receipt:</span>
              <span className="font-bold">{transaction.receiptNo}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{formatDateTime(transaction.date)}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer:</span>
              <span>{transaction.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment:</span>
              <span className="font-bold">{methodLabel}</span>
            </div>
          </div>

          <div className="space-y-2 border-b border-dashed border-stone-300 py-3">
            {transaction.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`}>
                <div className="font-bold text-stone-900">{item.name}</div>
                <div className="flex justify-between text-stone-600">
                  <span>
                    {item.qty} {item.unit} x {formatRupiah(item.sellingPrice)}
                    {item.discount > 0 ? ` (-${formatRupiah(item.discount)})` : ''}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatRupiah(item.lineTotal)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 pt-3 text-sm">
            <div className="flex justify-between font-extrabold text-stone-900">
              <span>TOTAL</span>
              <span>{formatRupiah(transaction.totalRevenue)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>PAID</span>
              <span>{formatRupiah(transaction.paidAmount)}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-emerald-700">
              <span>CHANGE</span>
              <span>{formatRupiah(transaction.changeAmount)}</span>
            </div>
          </div>

          <div className="mt-5 text-center text-[11px] text-stone-500">
            Thank you for shopping at {settings.storeName}!
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-2 border-t border-stone-200 bg-stone-50 p-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex flex-1 items-center justify-center rounded-xl bg-[#6D7A32] py-2.5 text-sm font-bold text-white hover:bg-[#5A6528]"
          >
            Done / Next Customer
          </button>
        </div>
      </div>
    </div>
  );
};
