import React, { useMemo, useRef, useState } from 'react';
import {
  Banknote,
  CreditCard,
  Menu,
  Package,
  PlusSquare,
  ReceiptText,
  RotateCcw,
  ScanBarcode,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type { CartItem, Member, PageId, PaymentMethod, Product, StoreSettings, Transaction } from '../types';
import { formatDateOnly, formatNumber, formatRupiah, parseCurrencyInput } from '../utils/format';
import { ProductPickerModal } from './ProductPickerModal';
import { ReceiptModal } from './ReceiptModal';

interface CashierPageProps {
  settings: StoreSettings;
  products: Product[];
  members: Member[];
  cart: CartItem[];
  nextReceiptNo: string;
  lowStockCount: number;
  onOpenSidebar: () => void;
  onNavigate: (page: PageId) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onUpdateQty: (productId: string, deltaOrExact: number, isExact?: boolean) => void;
  onUpdateDiscount: (productId: string, discount: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCompleteTransaction: (params: {
    paymentMethod: PaymentMethod;
    customerId: string;
    paidAmount: number;
  }) => Transaction | null;
}

export const CashierPage: React.FC<CashierPageProps> = ({
  settings,
  products,
  members,
  cart,
  nextReceiptNo,
  lowStockCount,
  onOpenSidebar,
  onNavigate,
  onAddToCart,
  onUpdateQty,
  onUpdateDiscount,
  onRemoveItem,
  onClearCart,
  onCompleteTransaction,
}) => {
  const [searchText, setSearchText] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('general');
  const [paidInput, setPaidInput] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [completedTrx, setCompletedTrx] = useState<Transaction | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const totalAmount = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Math.max(0, item.sellingPrice * item.qty - item.discount),
        0,
      ),
    [cart],
  );

  const paidNumeric = useMemo(() => parseCurrencyInput(paidInput), [paidInput]);
  const changeAmount = useMemo(
    () => Math.max(0, paidNumeric - totalAmount),
    [paidNumeric, totalAmount],
  );

  // Autocomplete matches from Product Stock Data
  const autocompleteResults = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q),
      )
      .slice(0, 7);
  }, [products, searchText]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleSelectProduct = (product: Product) => {
    if (product.stock <= 0) {
      showToast(`Out of stock: ${product.name}`);
      return;
    }
    onAddToCart(product, 1);
    setSearchText('');
    setShowAutocomplete(false);
    searchInputRef.current?.focus();
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim().toLowerCase();
    if (!q) return;
    const exactMatch = products.find((p) => p.code.toLowerCase() === q);
    if (exactMatch) {
      handleSelectProduct(exactMatch);
      return;
    }
    if (autocompleteResults.length === 1) {
      handleSelectProduct(autocompleteResults[0]);
      return;
    }
    if (autocompleteResults.length === 0) {
      showToast(`Product "${searchText}" not found`);
    }
  };

  const handleNewTransaction = () => {
    onClearCart();
    setPaidInput('');
    setSelectedCustomerId('general');
    setSearchText('');
    searchInputRef.current?.focus();
  };

  const handlePay = (method: PaymentMethod) => {
    if (cart.length === 0) {
      showToast('Cart is empty. Add products first.');
      return;
    }
    if (method === 'cash' && paidNumeric < totalAmount) {
      showToast('Paid amount is less than Total Amount.');
      return;
    }
    const trx = onCompleteTransaction({
      paymentMethod: method,
      customerId: selectedCustomerId,
      paidAmount: method === 'cash' ? paidNumeric : method === 'non_cash' ? totalAmount : paidNumeric,
    });
    if (trx) {
      setCompletedTrx(trx);
      setPaidInput('');
      setSelectedCustomerId('general');
    }
  };

  const todayDisplay = formatDateOnly(new Date().toISOString());

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F5F5F4]">
      {/* TOP HEADER */}
      <header className="flex shrink-0 items-center justify-between gap-3 bg-[#6D7A32] px-3 py-2.5 text-white shadow-md sm:px-5 sm:py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open Navigation Menu"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A6528] text-white hover:bg-[#48511F] active:scale-95"
          >
            <Menu className="h-6 w-6" />
            {lowStockCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-[#6D7A32]">
                {lowStockCount}
              </span>
            )}
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-wide uppercase sm:text-2xl">
              {settings.storeName}
            </h1>
            <p className="hidden truncate text-xs text-stone-200/90 sm:block">
              Point of Sale • Cashier Mode
            </p>
          </div>
        </div>

        {/* Large Total Amount Display Box */}
        <div className="flex flex-col items-end rounded-xl border border-white/15 bg-[#48511F] px-3.5 py-1.5 shadow-inner sm:px-6 sm:py-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-300 sm:text-xs">
            Total Amount
          </span>
          <span className="text-xl font-black tracking-tight text-[#FBBF24] sm:text-3xl">
            {formatRupiah(totalAmount)}
          </span>
        </div>
      </header>

      {/* SEARCH / BARCODE BAR */}
      <div className="relative z-20 shrink-0 border-b border-stone-200 bg-white px-3 py-2.5 shadow-xs sm:px-5">
        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <form onSubmit={handleBarcodeSubmit} className="relative flex-1 min-w-[200px]">
            <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6D7A32]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchText}
              onFocus={() => setShowAutocomplete(true)}
              onBlur={() => setTimeout(() => setShowAutocomplete(false), 180)}
              onChange={(e) => {
                setSearchText(e.target.value);
                setShowAutocomplete(true);
              }}
              placeholder="Scan barcode or type product code / name..."
              className="h-11 w-full rounded-xl border border-stone-300 bg-[#F5F5F4] pl-10 pr-4 text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:border-[#6D7A32] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D7A32]/25"
            />

            {/* Autocomplete Dropdown */}
            {showAutocomplete && autocompleteResults.length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-40 max-h-72 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-xl">
                {autocompleteResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectProduct(p);
                    }}
                    className="flex w-full items-center justify-between border-b border-stone-100 px-4 py-2.5 text-left last:border-b-0 hover:bg-[#6D7A32]/10"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="truncate text-sm font-bold text-stone-900">
                        {p.name}
                      </div>
                      <div className="text-xs text-stone-500">
                        {p.code} • Stock:{' '}
                        <span className={p.stock <= settings.lowStockThreshold ? 'font-bold text-red-600' : 'font-semibold text-emerald-700'}>
                          {p.stock} {p.unit}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-sm font-bold text-[#48511F]">
                      {formatRupiah(p.sellingPrice)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </form>

          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#FBBF24] px-4 text-sm font-bold text-stone-900 shadow-xs hover:bg-amber-300 active:scale-95"
          >
            <Search className="h-4.5 w-4.5" />
            <span>Search Product</span>
          </button>

          <button
            type="button"
            onClick={handleNewTransaction}
            className="flex h-11 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white shadow-xs hover:bg-red-700 active:scale-95"
          >
            <RotateCcw className="h-4.5 w-4.5" />
            <span>New Transaction</span>
          </button>
        </div>

        {/* Toast Notification */}
        {toastMsg && (
          <div className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200">
            {toastMsg}
          </div>
        )}
      </div>

      {/* CENTER AREA: LEFT ACTION RAIL + CART TABLE */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Action Rail */}
        <aside className="flex w-16 shrink-0 flex-col items-center gap-2.5 border-r border-stone-200 bg-white py-3 sm:w-20">
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="flex w-13 flex-col items-center gap-1 rounded-xl bg-[#6D7A32]/10 p-2 text-[#48511F] hover:bg-[#6D7A32]/20 active:scale-95 sm:w-16"
            title="Add Product"
          >
            <PlusSquare className="h-5 w-5" />
            <span className="text-[10px] font-bold leading-tight text-center">Add</span>
          </button>

          <button
            type="button"
            onClick={handleNewTransaction}
            className="flex w-13 flex-col items-center gap-1 rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100 active:scale-95 sm:w-16"
            title="Clear Cart"
          >
            <Trash2 className="h-5 w-5" />
            <span className="text-[10px] font-bold leading-tight text-center">Clear</span>
          </button>

          <div className="my-1 h-px w-10 bg-stone-200" />

          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="flex w-13 flex-col items-center gap-1 rounded-xl bg-stone-100 p-2 text-stone-700 hover:bg-stone-200 active:scale-95 sm:w-16"
            title="Product Stock Data"
          >
            <Package className="h-5 w-5" />
            <span className="text-[10px] font-bold leading-tight text-center">Stock</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('members')}
            className="flex w-13 flex-col items-center gap-1 rounded-xl bg-stone-100 p-2 text-stone-700 hover:bg-stone-200 active:scale-95 sm:w-16"
            title="Member Data"
          >
            <Users className="h-5 w-5" />
            <span className="text-[10px] font-bold leading-tight text-center">Member</span>
          </button>
        </aside>

        {/* Customer Shopping Cart Table */}
        <main className="flex-1 overflow-auto p-2.5 sm:p-4">
          <div className="h-full overflow-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-[#5A6528] text-xs font-bold uppercase tracking-wider text-white">
                <tr>
                  <th className="w-12 px-3 py-3 text-center">No</th>
                  <th className="px-3 py-3">Product Name</th>
                  <th className="px-3 py-3 text-right">Price</th>
                  <th className="w-36 px-3 py-3 text-center">Qty</th>
                  <th className="w-20 px-3 py-3 text-center">Unit</th>
                  <th className="w-32 px-3 py-3 text-right">Discount</th>
                  <th className="px-3 py-3 text-right">Total</th>
                  <th className="w-16 px-3 py-3 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-stone-400">
                      <div className="flex flex-col items-center gap-2">
                        <ScanBarcode className="h-10 w-10 text-stone-300" />
                        <div className="text-base font-semibold text-stone-500">
                          Shopping Cart is Empty
                        </div>
                        <div className="text-xs">
                          Scan a barcode, type a product name above, or tap{' '}
                          <span className="font-bold text-[#6D7A32]">Search Product</span>.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  cart.map((item, idx) => {
                    const lineTotal = Math.max(0, item.sellingPrice * item.qty - item.discount);
                    return (
                      <tr key={item.productId} className="hover:bg-stone-50/80">
                        <td className="px-3 py-2.5 text-center font-semibold text-stone-500">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-stone-900">{item.name}</div>
                          <div className="font-mono text-[11px] text-stone-400">{item.code}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium text-stone-700">
                          {formatRupiah(item.sellingPrice)}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, -1)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-200 text-base font-bold text-stone-800 hover:bg-stone-300 active:scale-95"
                            >
                              -
                            </button>
                            <span className="min-w-8 text-center font-bold text-stone-900">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, 1)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D7A32] text-base font-bold text-white hover:bg-[#5A6528] active:scale-95"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700">
                            {item.unit}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={item.discount > 0 ? formatNumber(item.discount) : ''}
                            placeholder="0"
                            onChange={(e) =>
                              onUpdateDiscount(item.productId, parseCurrencyInput(e.target.value))
                            }
                            className="w-24 rounded-lg border border-stone-300 bg-[#F5F5F4] px-2 py-1.5 text-right text-xs font-semibold text-stone-900 focus:border-[#6D7A32] focus:bg-white focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right font-extrabold text-[#48511F]">
                          {formatRupiah(lineTotal)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.productId)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 active:scale-95"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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

      {/* PAYMENT FOOTER */}
      <footer className="shrink-0 border-t border-[#48511F] bg-[#5A6528] px-3 py-3 text-white shadow-lg sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Transaction Info */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:items-center lg:gap-4">
            <div className="rounded-xl bg-[#48511F] px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-stone-300">Date</div>
              <div className="text-xs font-bold text-white sm:text-sm">{todayDisplay}</div>
            </div>

            <div className="rounded-xl bg-[#48511F] px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-stone-300">Receipt No</div>
              <div className="font-mono text-xs font-bold text-[#FBBF24] sm:text-sm">
                {nextReceiptNo}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[10px] uppercase tracking-wider text-stone-200 mb-0.5">
                Customer
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="h-9 w-full rounded-xl border border-white/20 bg-[#48511F] px-2.5 text-xs font-semibold text-white focus:outline-none sm:text-sm"
              >
                <option value="general">General Customer</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.memberId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Paid & Change + 3 Payment Buttons */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:gap-3">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
              <div className="rounded-xl bg-[#48511F] px-3 py-1.5">
                <label className="block text-[10px] uppercase tracking-wider text-stone-300">
                  Paid (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={paidInput}
                  onChange={(e) => {
                    const num = parseCurrencyInput(e.target.value);
                    setPaidInput(num > 0 ? formatNumber(num) : '');
                  }}
                  placeholder="0"
                  className="w-full bg-transparent text-sm font-extrabold text-white placeholder:text-stone-400 focus:outline-none sm:w-28 sm:text-base"
                />
              </div>

              <div className="rounded-xl bg-[#48511F] px-3 py-1.5">
                <div className="text-[10px] uppercase tracking-wider text-stone-300">
                  Change (Rp)
                </div>
                <div className="text-sm font-extrabold text-[#FBBF24] sm:min-w-28 sm:text-base">
                  {formatRupiah(changeAmount)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handlePay('cash')}
                className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-extrabold text-white shadow hover:bg-emerald-500 active:scale-95 sm:px-4 sm:text-sm"
              >
                <Banknote className="h-4.5 w-4.5 shrink-0" />
                <span>PAY CASH</span>
              </button>

              <button
                type="button"
                onClick={() => handlePay('non_cash')}
                className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 text-xs font-extrabold text-white shadow hover:bg-sky-400 active:scale-95 sm:px-4 sm:text-sm"
              >
                <CreditCard className="h-4.5 w-4.5 shrink-0" />
                <span>NON-CASH</span>
              </button>

              <button
                type="button"
                onClick={() => handlePay('debt')}
                className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-white shadow hover:bg-amber-400 active:scale-95 sm:px-4 sm:text-sm"
              >
                <ReceiptText className="h-4.5 w-4.5 shrink-0" />
                <span>DEBT</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProductPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        products={products}
        onSelectProduct={handleSelectProduct}
      />

      <ReceiptModal
        transaction={completedTrx}
        settings={settings}
        onClose={() => setCompletedTrx(null)}
      />
    </div>
  );
};
