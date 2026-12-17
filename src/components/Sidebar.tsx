import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  BarChart3,
  ClipboardList,
  Clock,
  CreditCard,
  Package,
  ReceiptText,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { PageId } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  storeName: string;
  lowStockCount: number;
}

interface MenuItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activePage,
  onSelectPage,
  storeName,
  lowStockCount,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;

  const groups: MenuGroup[] = [
    {
      title: 'Main Menu',
      items: [
        { id: 'cashier', label: 'Cashier', icon: ShoppingCart },
        { id: 'products', label: 'Product Stock Data', icon: Package },
        { id: 'cash-transactions', label: 'Cash Transactions', icon: Banknote },
        { id: 'debt-transactions', label: 'Debt / Credit Transactions', icon: ReceiptText },
        { id: 'non-cash-transactions', label: 'Non-Cash Transactions', icon: CreditCard },
      ],
    },
    {
      title: 'Store Management',
      items: [
        {
          id: 'low-stock',
          label: 'Low Stock',
          icon: AlertTriangle,
          badge: lowStockCount,
        },
        { id: 'sales-report', label: 'Laporan Penjualan', icon: ClipboardList },
        { id: 'profit-loss', label: 'Profit & Loss Report', icon: BarChart3 },
        { id: 'expenses', label: 'Cash Out / Expenses', icon: Wallet },
        { id: 'suppliers', label: 'Supplier Data', icon: Truck },
      ],
    },
    {
      title: 'Customers & Store',
      items: [
        { id: 'members', label: 'Member Data', icon: Users },
        { id: 'settings', label: 'Store Settings', icon: Settings },
      ],
    },
  ];

  const handleSelect = (page: PageId) => {
    onSelectPage(page);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex no-print">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#2B2F1D] text-stone-100 shadow-2xl">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#232717] px-4 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6D7A32] text-white shadow">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-bold tracking-wide text-white">
                {storeName}
              </div>
              <div className="text-xs text-stone-400">POS & Store Management</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-300 hover:bg-[#3A4028] hover:text-white active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {groups.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#6D7A32] text-white shadow-sm'
                          : 'text-stone-200 hover:bg-[#3A4028] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="ml-2 inline-flex min-w-6 items-center justify-center rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Cashier Info & Real-time Digital Clock */}
        <div className="border-t border-white/10 bg-[#232717] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D7A32]/30 text-[#FBBF24]">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-stone-400">
                  Cashier
                </div>
                <div className="text-sm font-semibold text-white">Admin</div>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-sm font-mono font-bold text-[#FBBF24]">
                <Clock className="h-3.5 w-3.5" />
                <span>{timeStr}</span>
              </div>
              <div className="text-[11px] text-stone-400">{dateStr}</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
