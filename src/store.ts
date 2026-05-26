import { create } from 'zustand';
import { Transaction, Category, Stats } from './types';

interface BudgetStore {
  transactions: Transaction[];
  categories: Category[];
  stats: Stats | null;
  loading: boolean;
  fetchTransactions: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchStats: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'createdAt'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  exportData: () => void;
  importData: (data: { transactions: Transaction[]; categories: Category[] }) => Promise<void>;
};

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  transactions: [],
  categories: [],
  stats: null,
  loading: false,

  fetchTransactions: async () => {
    set({ loading: true });
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      set({ transactions: data, loading: false });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      set({ loading: false });
    }
  },

  fetchCategories: async () => {
    set({ loading: true });
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      set({ categories: data, loading: false });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      set({ loading: false });
    }
  },

  fetchStats: async () => {
    set({ loading: true });
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      set({ stats: data, loading: false });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      set({ loading: false });
    }
  },

  addTransaction: async (transaction) => {
    try {
      const newTransaction = {
        ...transaction,
        createdAt: new Date().toISOString(),
      };
      await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransaction),
      });
      await get().fetchTransactions();
      await get().fetchStats();
    } catch (error) {
      console.error('Failed to add transaction:', error);
    }
  },

  updateTransaction: async (transaction) => {
    try {
      await fetch(`/api/transactions/${transaction.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction),
      });
      await get().fetchTransactions();
      await get().fetchStats();
    } catch (error) {
      console.error('Failed to update transaction:', error);
    }
  },

  deleteTransaction: async (id) => {
    try {
      await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });
      await get().fetchTransactions();
      await get().fetchStats();
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  },

  addCategory: async (category) => {
    try {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category),
      });
      await get().fetchCategories();
    } catch (error) {
      console.error('Failed to add category:', error);
    }
  },

  deleteCategory: async (id) => {
    try {
      await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });
      await get().fetchCategories();
    } catch (error) {
      console.error('Failed to delete category:', error);
    }
  },

  exportData: () => {
    const state = get();
    const data = {
      transactions: state.transactions,
      categories: state.categories,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  },

  importData: async (data) => {
    try {
      for (const cat of data.categories) {
        await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cat),
        });
      }
      for (const tx of data.transactions) {
        await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tx),
        });
      }
      await get().fetchCategories();
      await get().fetchTransactions();
      await get().fetchStats();
    } catch (error) {
      console.error('Failed to import data:', error);
    }
  },
}));

