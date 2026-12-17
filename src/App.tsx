import { useState } from 'react';
import { CashierPage } from './components/CashierPage';
import { ExpensesPage } from './components/ExpensesPage';
import { LowStockPage } from './components/LowStockPage';
import { MembersPage } from './components/MembersPage';
import { ProductStockPage } from './components/ProductStockPage';
import { ProfitLossPage } from './components/ProfitLossPage';
import { SalesReportPage } from './components/SalesReportPage';
import { SettingsPage } from './components/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { SuppliersPage } from './components/SuppliersPage';
import { TransactionsPage } from './components/TransactionsPage';
import { usePosStore } from './store/usePosStore';
import type { PageId } from './types';

export function App() {
  const [activePage, setActivePage] = useState<PageId>('cashier');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const store = usePosStore();
  const lowStockCount = store.lowStockProducts.length;
  const openSidebar = () => setIsSidebarOpen(true);
  const backToCashier = () => setActivePage('cashier');

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activePage={activePage}
        onSelectPage={setActivePage}
        storeName={store.settings.storeName}
        lowStockCount={lowStockCount}
      />

      {activePage === 'cashier' && (
        <CashierPage
          settings={store.settings}
          products={store.products}
          members={store.members}
          cart={store.cart}
          nextReceiptNo={store.nextReceiptNo}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onNavigate={setActivePage}
          onAddToCart={store.addToCart}
          onUpdateQty={store.updateCartQty}
          onUpdateDiscount={store.updateCartDiscount}
          onRemoveItem={store.removeCartItem}
          onClearCart={store.clearCart}
          onCompleteTransaction={store.completeTransaction}
        />
      )}

      {activePage === 'products' && (
        <ProductStockPage
          products={store.products}
          lowStockThreshold={store.settings.lowStockThreshold}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onAddProduct={store.addProduct}
          onUpdateProduct={store.updateProduct}
          onDeleteProduct={store.deleteProduct}
          onAddToCashier={(p) => store.addToCart(p, 1)}
        />
      )}

      {activePage === 'cash-transactions' && (
        <TransactionsPage
          method="cash"
          transactions={store.transactions}
          settings={store.settings}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
        />
      )}

      {activePage === 'debt-transactions' && (
        <TransactionsPage
          method="debt"
          transactions={store.transactions}
          settings={store.settings}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onMarkDebtPaid={store.markDebtAsPaid}
        />
      )}

      {activePage === 'non-cash-transactions' && (
        <TransactionsPage
          method="non_cash"
          transactions={store.transactions}
          settings={store.settings}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
        />
      )}

      {activePage === 'low-stock' && (
        <LowStockPage
          lowStockProducts={store.lowStockProducts}
          threshold={store.settings.lowStockThreshold}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onRestock={store.restockProduct}
        />
      )}

      {activePage === 'sales-report' && (
        <SalesReportPage
          transactions={store.transactions}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
        />
      )}

      {activePage === 'profit-loss' && (
        <ProfitLossPage
          transactions={store.transactions}
          expenses={store.expenses}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
        />
      )}

      {activePage === 'expenses' && (
        <ExpensesPage
          expenses={store.expenses}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onAddExpense={store.addExpense}
          onDeleteExpense={store.deleteExpense}
        />
      )}

      {activePage === 'suppliers' && (
        <SuppliersPage
          suppliers={store.suppliers}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onAddSupplier={store.addSupplier}
          onUpdateSupplier={store.updateSupplier}
          onDeleteSupplier={store.deleteSupplier}
        />
      )}

      {activePage === 'members' && (
        <MembersPage
          members={store.members}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onAddMember={store.addMember}
          onUpdateMember={store.updateMember}
          onDeleteMember={store.deleteMember}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          settings={store.settings}
          lowStockCount={lowStockCount}
          onOpenSidebar={openSidebar}
          onBackToCashier={backToCashier}
          onUpdateSettings={store.updateSettings}
          onResetDemoData={store.resetDemoData}
        />
      )}
    </div>
  );
}

export default App;
