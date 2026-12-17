import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Calendar,
  CreditCard,
  Download,
  PackageCheck,
  ReceiptText,
  Search,
  TrendingUp,
} from 'lucide-react';
import type { PaymentMethod, Transaction } from '../types';
import { formatDateTime, formatRupiah } from '../utils/format';
import { PageHeader } from './PageHeader';

interface SalesReportPageProps {
  transactions: Transaction[];
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
}

type DatePreset = 'all' | 'today' | 'yesterday' | 'custom';
type MethodFilter = 'all' | PaymentMethod;

interface SoldItemRow {
  id: string;
  date: string;
  receiptNo: string;
  productName: string;
  productCode: string;
  unitPrice: number;
  qty: number;
  unit: string;
  subtotal: number;
  paymentMethod: PaymentMethod;
}

function toLocalYmd(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const SalesReportPage: React.FC<SalesReportPageProps> = ({
  transactions,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
}) => {
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [startDate, setStartDate] = useState(() => toLocalYmd(new Date()));
  const [endDate, setEndDate] = useState(() => toLocalYmd(new Date()));
  const [methodFilter, setMethodFilter] = useState<MethodFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Flatten all transaction items into individual sold item rows
  const allRows = useMemo<SoldItemRow[]>(() => {
    const rows: SoldItemRow[] = [];
    for (const trx of transactions) {
      trx.items.forEach((item, idx) => {
        rows.push({
          id: `${trx.id}-${item.productId}-${idx}`,
          date: trx.date,
          receiptNo: trx.receiptNo,
          productName: item.name,
          productCode: item.code,
          unitPrice: item.sellingPrice,
          qty: item.qty,
          unit: item.unit,
          subtotal: item.lineTotal,
          paymentMethod: trx.paymentMethod,
        });
      });
    }
    return rows;
  }, [transactions]);

  const filteredRows = useMemo(() => {
    const todayYmd = toLocalYmd(new Date());
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yesterdayYmd = toLocalYmd(yest);
    const q = searchQuery.trim().toLowerCase();

    return allRows.filter((row) => {
      const rowYmd = toLocalYmd(new Date(row.date));

      if (datePreset === 'today' && rowYmd !== todayYmd) return false;
      if (datePreset === 'yesterday' && rowYmd !== yesterdayYmd) return false;
      if (datePreset === 'custom') {
        if (startDate && rowYmd < startDate) return false;
        if (endDate && rowYmd > endDate) return false;
      }

      if (methodFilter !== 'all' && row.paymentMethod !== methodFilter) return false;

      if (
        q &&
        !row.productName.toLowerCase().includes(q) &&
        !row.receiptNo.toLowerCase().includes(q) &&
        !row.productCode.toLowerCase().includes(q)
      ) {
        return false;
      }

      return true;
    });
  }, [allRows, datePreset, startDate, endDate, methodFilter, searchQuery]);

  const summary = useMemo(() => {
    let totalQty = 0;
    let totalOmzet = 0;
    let totalCash = 0;
    let totalNonCash = 0;
    let totalDebt = 0;

    for (const r of filteredRows) {
      totalQty += r.qty;
      totalOmzet += r.subtotal;
      if (r.paymentMethod === 'cash') totalCash += r.subtotal;
      else if (r.paymentMethod === 'non_cash') totalNonCash += r.subtotal;
      else totalDebt += r.subtotal;
    }

    return { totalQty, totalOmzet, totalCash, totalNonCash, totalDebt };
  }, [filteredRows]);

  const methodBadge = (m: PaymentMethod) => {
    if (m === 'cash') return { label: 'Cash', cls: 'bg-emerald-100 text-emerald-800' };
    if (m === 'non_cash') return { label: 'Non-Tunai', cls: 'bg-sky-100 text-sky-800' };
    return { label: 'Hutang', cls: 'bg-amber-100 text-amber-800' };
  };

  const handleExportCsv = () => {
    const headers = [
      'Tanggal & Waktu',
      'No. Nota',
      'Nama Barang',
      'Harga Satuan',
      'Qty',
      'Satuan',
      'Total Harga',
      'Metode Pembayaran',
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val);
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };

    const lines = [
      headers.join(','),
      ...filteredRows.map((r) => {
        const methodText =
          r.paymentMethod === 'cash'
            ? 'Cash'
            : r.paymentMethod === 'non_cash'
              ? 'Non-Tunai'
              : 'Hutang';
        return [
          escapeCsv(formatDateTime(r.date)),
          escapeCsv(r.receiptNo),
          escapeCsv(r.productName),
          r.unitPrice,
          r.qty,
          escapeCsv(r.unit),
          r.subtotal,
          escapeCsv(methodText),
        ].join(',');
      }),
    ];

    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-penjualan-${toLocalYmd(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Laporan Penjualan (Barang Terjual)"
        subtitle={`${filteredRows.length} baris item terjual`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
        rightSlot={
          <button
            type="button"
            disabled={filteredRows.length === 0}
            onClick={handleExportCsv}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3.5 text-sm font-bold text-stone-900 shadow hover:bg-amber-300 active:scale-95 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        }
      />

      <main className="flex-1 space-y-4 p-3 sm:p-5">
        {/* 5 Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Total Item Terjual</span>
              <PackageCheck className="h-4.5 w-4.5 text-[#6D7A32]" />
            </div>
            <div className="mt-1.5 text-xl font-black text-stone-900">
              {summary.totalQty} <span className="text-xs font-semibold text-stone-500">Qty</span>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Total Omzet</span>
              <TrendingUp className="h-4.5 w-4.5 text-[#6D7A32]" />
            </div>
            <div className="mt-1.5 text-xl font-black text-[#48511F]">
              {formatRupiah(summary.totalOmzet)}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-emerald-700">
              <span>Total Cash</span>
              <Banknote className="h-4.5 w-4.5 text-emerald-600" />
            </div>
            <div className="mt-1.5 text-xl font-black text-emerald-800">
              {formatRupiah(summary.totalCash)}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-sky-700">
              <span>Total Non-Tunai</span>
              <CreditCard className="h-4.5 w-4.5 text-sky-600" />
            </div>
            <div className="mt-1.5 text-xl font-black text-sky-800">
              {formatRupiah(summary.totalNonCash)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-amber-700">
              <span>Total Hutang</span>
              <ReceiptText className="h-4.5 w-4.5 text-amber-600" />
            </div>
            <div className="mt-1.5 text-xl font-black text-amber-800">
              {formatRupiah(summary.totalDebt)}
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            {/* Date Filter */}
            <div className="flex-1">
              <label className="mb-1 flex items-center gap-1 text-xs font-bold uppercase text-stone-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>Filter Tanggal</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'today', label: 'Hari Ini' },
                    { id: 'yesterday', label: 'Kemarin' },
                    { id: 'all', label: 'Semua Tanggal' },
                    { id: 'custom', label: 'Rentang Tanggal' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDatePreset(opt.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      datePreset === opt.id
                        ? 'bg-[#6D7A32] text-white shadow-xs'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {datePreset === 'custom' && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-9 rounded-lg border border-stone-300 px-2.5 text-xs font-semibold focus:border-[#6D7A32] focus:outline-none"
                  />
                  <span className="text-xs font-semibold text-stone-400">s/d</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-9 rounded-lg border border-stone-300 px-2.5 text-xs font-semibold focus:border-[#6D7A32] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Payment Method Filter */}
            <div className="w-full lg:w-52">
              <label className="mb-1 block text-xs font-bold uppercase text-stone-500">
                Metode Pembayaran
              </label>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value as MethodFilter)}
                className="h-10 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] px-3 text-xs font-bold text-stone-800 focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              >
                <option value="all">Semua Metode</option>
                <option value="cash">Cash</option>
                <option value="non_cash">Non-Tunai</option>
                <option value="debt">Hutang</option>
              </select>
            </div>

            {/* Search Box */}
            <div className="w-full lg:w-72">
              <label className="mb-1 block text-xs font-bold uppercase text-stone-500">
                Cari Barang / No. Nota
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nama barang atau TRX-..."
                  className="h-10 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] pl-9 pr-3 text-xs font-medium focus:border-[#6D7A32] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Items Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Tanggal & Waktu</th>
                <th className="px-4 py-3">No. Nota</th>
                <th className="px-4 py-3">Nama Barang</th>
                <th className="px-4 py-3 text-right">Harga Satuan</th>
                <th className="px-4 py-3 text-center">Qty / Kuantitas</th>
                <th className="px-4 py-3 text-right">Total Harga</th>
                <th className="px-4 py-3 text-center">Metode Pembayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    Tidak ada data barang terjual untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const badge = methodBadge(row.paymentMethod);
                  return (
                    <tr key={row.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 text-xs text-stone-600">
                        {formatDateTime(row.date)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-stone-800">
                        {row.receiptNo}
                      </td>
                      <td className="px-4 py-3 font-bold text-stone-900">
                        {row.productName}
                      </td>
                      <td className="px-4 py-3 text-right text-stone-600">
                        {formatRupiah(row.unitPrice)}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-stone-800">
                        {row.qty}{' '}
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[11px] font-semibold text-stone-600">
                          {row.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-[#48511F]">
                        {formatRupiah(row.subtotal)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
