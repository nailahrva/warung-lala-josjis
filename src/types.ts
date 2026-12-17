export type PageId =
  | 'cashier'
  | 'products'
  | 'cash-transactions'
  | 'debt-transactions'
  | 'non-cash-transactions'
  | 'low-stock'
  | 'sales-report'
  | 'profit-loss'
  | 'expenses'
  | 'suppliers'
  | 'members'
  | 'settings';

export type PaymentMethod = 'cash' | 'non_cash' | 'debt';

export type DebtStatus = 'unpaid' | 'paid';

export const PRODUCT_UNITS = ['PCS', 'PAK', 'PCH', 'BKS', 'KG', 'BTL', 'DUS', 'LTR'] as const;

export interface Product {
  id: string;
  code: string;
  name: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  unit: string;
}

export interface CartItem {
  productId: string;
  code: string;
  name: string;
  costPrice: number;
  sellingPrice: number;
  qty: number;
  unit: string;
  discount: number;
}

export interface TransactionItem {
  productId: string;
  code: string;
  name: string;
  costPrice: number;
  sellingPrice: number;
  qty: number;
  unit: string;
  discount: number;
  lineTotal: number;
}

export interface Transaction {
  id: string;
  receiptNo: string;
  date: string; // ISO string
  customerId: string; // 'general' or Member.id
  customerName: string;
  paymentMethod: PaymentMethod;
  debtStatus: DebtStatus; // relevant for debt ('unpaid' | 'paid'), always 'paid' for cash/non_cash
  items: TransactionItem[];
  totalRevenue: number;
  totalCost: number;
  paidAmount: number;
  changeAmount: number;
}

export interface Expense {
  id: string;
  date: string; // ISO string
  description: string;
  amount: number;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  phone: string;
}

export interface Member {
  id: string;
  memberId: string;
  name: string;
  phone: string;
  points: number;
}

export interface StoreSettings {
  storeName: string;
  addressPhone: string;
  lowStockThreshold: number;
}
