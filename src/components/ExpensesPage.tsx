import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import type { Expense } from '../types';
import { formatDateTime, formatNumber, formatRupiah, parseCurrencyInput } from '../utils/format';
import { PageHeader } from './PageHeader';

interface ExpensesPageProps {
  expenses: Expense[];
  lowStockCount: number;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  onAddExpense: (description: string, amount: number) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpensesPage: React.FC<ExpensesPageProps> = ({
  expenses,
  lowStockCount,
  onOpenSidebar,
  onBackToCashier,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('');

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseCurrencyInput(amountInput);
    if (!description.trim() || amount <= 0) return;
    onAddExpense(description.trim(), amount);
    setDescription('');
    setAmountInput('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4]">
      <PageHeader
        title="Cash Out / Expenses"
        subtitle={`Total Operational Expenses: ${formatRupiah(totalExpenses)}`}
        onOpenSidebar={onOpenSidebar}
        onBackToCashier={onBackToCashier}
        lowStockCount={lowStockCount}
      />

      <main className="flex-1 space-y-5 p-3 sm:p-5">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
        >
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-800">
            <Wallet className="h-4.5 w-4.5 text-[#6D7A32]" />
            <span>Record New Store Expense</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-bold uppercase text-stone-500">
                Description
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Plastic bags, electricity token, fuel"
                className="h-11 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] px-3 text-sm focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-bold uppercase text-stone-500">
                Amount (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                value={amountInput}
                onChange={(e) => {
                  const num = parseCurrencyInput(e.target.value);
                  setAmountInput(num > 0 ? formatNumber(num) : '');
                }}
                placeholder="e.g. 25.000"
                className="h-11 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] px-3 text-sm font-bold focus:border-[#6D7A32] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#6D7A32] px-4 text-sm font-bold text-white hover:bg-[#5A6528] active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </form>

        {/* History Table */}
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Amount (Rp)</th>
                <th className="w-20 px-4 py-3 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-stone-400">
                    No expenses recorded yet.
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 text-xs text-stone-500">
                      {formatDateTime(exp.date)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-stone-900">
                      {exp.description}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-red-600">
                      {formatRupiah(exp.amount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
