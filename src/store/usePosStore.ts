import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_EXPENSES,
  INITIAL_MEMBERS,
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSACTIONS,
} from '../data/seedData';
import type {
  CartItem,
  Expense,
  Member,
  PaymentMethod,
  Product,
  StoreSettings,
  Supplier,
  Transaction,
  TransactionItem,
} from '../types';
import { generateReceiptNo } from '../utils/format';

const STORAGE_KEYS = {
  products: 'toko_lala_v1_products',
  transactions: 'toko_lala_v1_transactions',
  expenses: 'toko_lala_v1_expenses',
  suppliers: 'toko_lala_v1_suppliers',
  members: 'toko_lala_v1_members',
  settings: 'toko_lala_v1_settings',
} as const;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function usePosStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS),
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadFromStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS),
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadFromStorage(STORAGE_KEYS.expenses, INITIAL_EXPENSES),
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    loadFromStorage(STORAGE_KEYS.suppliers, INITIAL_SUPPLIERS),
  );
  const [members, setMembers] = useState<Member[]>(() =>
    loadFromStorage(STORAGE_KEYS.members, INITIAL_MEMBERS),
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  );

  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => saveToStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => saveToStorage(STORAGE_KEYS.transactions, transactions), [transactions]);
  useEffect(() => saveToStorage(STORAGE_KEYS.expenses, expenses), [expenses]);
  useEffect(() => saveToStorage(STORAGE_KEYS.suppliers, suppliers), [suppliers]);
  useEffect(() => saveToStorage(STORAGE_KEYS.members, members), [members]);
  useEffect(() => saveToStorage(STORAGE_KEYS.settings, settings), [settings]);

  // Low stock count (stock <= lowStockThreshold)
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= settings.lowStockThreshold),
    [products, settings.lowStockThreshold],
  );

  // Next receipt number based on today's transactions
  const nextReceiptNo = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const countToday = transactions.filter((t) => t.date.slice(0, 10) === todayStr).length;
    return generateReceiptNo(countToday);
  }, [transactions]);

  // Cart actions
  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, qty: item.qty + quantity }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          code: product.code,
          name: product.name,
          costPrice: product.costPrice,
          sellingPrice: product.sellingPrice,
          qty: quantity,
          unit: product.unit,
          discount: 0,
        },
      ];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, deltaOrExact: number, isExact = false) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = isExact ? deltaOrExact : item.qty + deltaOrExact;
          return { ...item, qty: Math.max(0, nextQty) };
        })
        .filter((item) => item.qty > 0),
    );
  }, []);

  const updateCartDiscount = useCallback((productId: string, discount: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item;
        const maxDiscount = item.sellingPrice * item.qty;
        return { ...item, discount: Math.max(0, Math.min(discount, maxDiscount)) };
      }),
    );
  }, []);

  const removeCartItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Checkout / Complete Transaction
  const completeTransaction = useCallback(
    (params: {
      paymentMethod: PaymentMethod;
      customerId: string;
      paidAmount: number;
    }): Transaction | null => {
      if (cart.length === 0) return null;

      const items: TransactionItem[] = cart.map((item) => {
        const lineTotal = Math.max(0, item.sellingPrice * item.qty - item.discount);
        return {
          productId: item.productId,
          code: item.code,
          name: item.name,
          costPrice: item.costPrice,
          sellingPrice: item.sellingPrice,
          qty: item.qty,
          unit: item.unit,
          discount: item.discount,
          lineTotal,
        };
      });

      const totalRevenue = items.reduce((sum, i) => sum + i.lineTotal, 0);
      const totalCost = items.reduce((sum, i) => sum + i.costPrice * i.qty, 0);

      const selectedMember =
        params.customerId !== 'general'
          ? members.find((m) => m.id === params.customerId)
          : undefined;

      const effectivePaid =
        params.paymentMethod === 'non_cash'
          ? totalRevenue
          : params.paymentMethod === 'debt'
            ? params.paidAmount
            : params.paidAmount;

      const changeAmount =
        params.paymentMethod === 'cash' ? Math.max(0, effectivePaid - totalRevenue) : 0;

      const newTransaction: Transaction = {
        id: makeId('trx'),
        receiptNo: nextReceiptNo,
        date: new Date().toISOString(),
        customerId: selectedMember ? selectedMember.id : 'general',
        customerName: selectedMember ? selectedMember.name : 'General Customer',
        paymentMethod: params.paymentMethod,
        debtStatus: params.paymentMethod === 'debt' ? 'unpaid' : 'paid',
        items,
        totalRevenue,
        totalCost,
        paidAmount: effectivePaid,
        changeAmount,
      };

      // 1. Deduct stock automatically
      setProducts((prev) =>
        prev.map((prod) => {
          const sold = items.find((i) => i.productId === prod.id);
          if (!sold) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - sold.qty) };
        }),
      );

      // 2. Award points if member (1 point per Rp 10.000)
      if (selectedMember) {
        const earnedPoints = Math.floor(totalRevenue / 10000);
        if (earnedPoints > 0) {
          setMembers((prev) =>
            prev.map((m) =>
              m.id === selectedMember.id ? { ...m, points: m.points + earnedPoints } : m,
            ),
          );
        }
      }

      // 3. Save transaction & clear cart
      setTransactions((prev) => [newTransaction, ...prev]);
      setCart([]);

      return newTransaction;
    },
    [cart, members, nextReceiptNo],
  );

  const markDebtAsPaid = useCallback((transactionId: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === transactionId && t.paymentMethod === 'debt'
          ? { ...t, debtStatus: 'paid', paidAmount: t.totalRevenue }
          : t,
      ),
    );
  }, []);

  // Product CRUD
  const addProduct = useCallback((data: Omit<Product, 'id'>) => {
    setProducts((prev) => [{ ...data, id: makeId('prod') }, ...prev]);
  }, []);

  const updateProduct = useCallback((id: string, data: Omit<Product, 'id'>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...data, id } : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const restockProduct = useCallback((id: string, addQty: number) => {
    if (addQty <= 0) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: p.stock + addQty } : p)),
    );
  }, []);

  // Expense CRUD
  const addExpense = useCallback((description: string, amount: number) => {
    setExpenses((prev) => [
      { id: makeId('exp'), date: new Date().toISOString(), description, amount },
      ...prev,
    ]);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Supplier CRUD
  const addSupplier = useCallback((data: Omit<Supplier, 'id'>) => {
    setSuppliers((prev) => [{ ...data, id: makeId('sup') }, ...prev]);
  }, []);

  const updateSupplier = useCallback((id: string, data: Omit<Supplier, 'id'>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...data, id } : s)));
  }, []);

  const deleteSupplier = useCallback((id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Member CRUD
  const addMember = useCallback((data: Omit<Member, 'id'>) => {
    setMembers((prev) => [{ ...data, id: makeId('mem') }, ...prev]);
  }, []);

  const updateMember = useCallback((id: string, data: Omit<Member, 'id'>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...data, id } : m)));
  }, []);

  const deleteMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // Settings
  const updateSettings = useCallback((next: StoreSettings) => {
    setSettings(next);
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setExpenses(INITIAL_EXPENSES);
    setSuppliers(INITIAL_SUPPLIERS);
    setMembers(INITIAL_MEMBERS);
    setSettings(DEFAULT_SETTINGS);
    setCart([]);
  }, []);

  return {
    products,
    lowStockProducts,
    transactions,
    expenses,
    suppliers,
    members,
    settings,
    cart,
    nextReceiptNo,
    addToCart,
    updateCartQty,
    updateCartDiscount,
    removeCartItem,
    clearCart,
    completeTransaction,
    markDebtAsPaid,
    addProduct,
    updateProduct,
    deleteProduct,
    restockProduct,
    addExpense,
    deleteExpense,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addMember,
    updateMember,
    deleteMember,
    updateSettings,
    resetDemoData,
  };
}
