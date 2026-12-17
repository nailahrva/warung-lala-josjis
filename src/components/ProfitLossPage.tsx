import React, { useMemo } from 'react';
import { Banknote, Package, TrendingUp, Wallet } from 'lucide-react';
import type { Expense, Transaction } from '../types';
import { formatDateTime, formatRupiah } from '../utils/format';
import { PageHeader } from './PageHeader';

interface ProfitLossPageProps {
  transactions: Transaction[];
  expenses: Expense[];
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
}

export const ProfitLossPage: React.FC<ProfitLossPageProps> = ({
  transactions,
  expenses,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
}) => {
  const summary = useMemo(() => {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalRevenue, 0);
    const totalCost = transactions.reduce((sum, t) => sum + t.totalCost, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalRevenue - totalCost - totalExpenses;
    return { totalRevenue, totalCost, totalExpenses, netProfit };
  }, [transactions, expenses]);

  const methodBadge = (m: Transaction['paymentMethod']) => {
    if (m === 'cash') return { label: 'Cash', cls: 'bg-emerald-100 text-emerald-800' };
    if (m === 'non_cash') return { label: 'Non-Cash', cls: 'bg-sky-100 text-sky-800' };
    return { label: 'Debt', cls: 'bg-amber-100 text-amber-800' };
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Profit & Loss Report"
        subtitle="Automatic financial summary from sales, cost of goods & expenses"
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
      />

      <main className="flex-1 space-y-5 p-3 sm:p-5">
        {/* 4 Summary Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
              <span>Total Revenue (Omzet)</span>
              <Banknote className="h-5 w-5 text-[#6D7A32]" />
            </div>
            <div className="mt-2 text-2xl font-black text-stone-900">
              {formatRupiah(summary.totalRevenue)}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
              <span>Total Cost of Goods (Modal)</span>
              <Package className="h-5 w-5 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-stone-900">
              {formatRupiah(summary.totalCost)}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
              <span>Cash Out / Expenses</span>
              <Wallet className="h-5 w-5 text-red-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-red-600">
              {formatRupiah(summary.totalExpenses)}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-600 p-4 text-white shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-emerald-100">
              <span>Net Profit</span>
              <TrendingUp className="h-5 w-5 text-[#FBBF24]" />
            </div>
            <div className="mt-2 text-2xl font-black text-white">
              {formatRupiah(summary.netProfit)}
            </div>
          </div>
        </div>

        {/* Gross Profit Breakdown Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="border-b border-stone-200 px-4 py-3">
            <h2 className="text-sm font-bold text-stone-800">
              Gross Profit Breakdown per Transaction
            </h2>
          </div>
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Receipt No</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-center">Method</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Cost (Modal)</th>
                <th className="px-4 py-3 text-right">Gross Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const gross = t.totalRevenue - t.totalCost;
                  const badge = methodBadge(t.paymentMethod);
                  return (
                    <tr key={t.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-stone-800">
                        {t.receiptNo}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {formatDateTime(t.date)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-stone-900">
                        {formatRupiah(t.totalRevenue)}
                      </td>
                      <td className="px-4 py-3 text-right text-stone-600">
                        {formatRupiah(t.totalCost)}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-emerald-700">
                        {formatRupiah(gross)}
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
