import React from 'react';
import { ArrowLeft, Menu } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onOpenSidebar: () => void;
  onBackToCashier: () => void;
  lowStockCount?: number;
  rightSlot?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  onOpenSidebar,
  onBackToCashier,
  lowStockCount = 0,
  rightSlot,
}) => {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-[#6D7A32] px-4 py-3 text-white shadow-md no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open menu"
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
          <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">{title}</h1>
          {subtitle && (
            <p className="truncate text-xs text-stone-200/90">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {rightSlot}
        <button
          type="button"
          onClick={onBackToCashier}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-[#48511F] px-3.5 text-sm font-semibold text-white hover:bg-[#3A4028] active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Cashier</span>
        </button>
      </div>
    </header>
  );
};
