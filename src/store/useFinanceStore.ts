import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  INITIAL_ASSETS,
  INITIAL_CATEGORY_BUDGETS,
  INITIAL_DINING_BUDGET,
  INITIAL_LIABILITIES,
  INITIAL_MONTHLY_BUDGET,
  INITIAL_TRANSACTIONS,
} from '../data/mockData';
import type {
  AssetAccount,
  CategoryBudgets,
  ExpenseCategory,
  FinanceTransaction,
  IncomeCategory,
  TransactionType,
  VersionedState,
} from '../types/lifeos';
import { migrateFinanceV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface FinanceStoreData extends VersionedState {
  transactions: FinanceTransaction[];
  assets: AssetAccount[];
  liabilities: number;
  monthlyBudget: number;
  diningBudget: number;
  categoryBudgets: CategoryBudgets;
}

export interface FinanceStoreState extends FinanceStoreData {
  addTransaction: (input: {
    type: TransactionType;
    category: ExpenseCategory | IncomeCategory;
    amount: number;
    account: string;
    note: string;
    date: string;
  }) => void;
  updateTransaction: (
    txId: string,
    patch: Partial<Omit<FinanceTransaction, 'id' | 'createdAt'>>,
  ) => void;
  deleteTransaction: (txId: string) => void;
  addAsset: (input: Omit<AssetAccount, 'id'>) => void;
  updateAsset: (assetId: string, patch: Partial<Omit<AssetAccount, 'id'>>) => void;
  deleteAsset: (assetId: string) => void;
  setLiabilities: (amount: number) => void;
  setMonthlyBudget: (budget: number) => void;
  setCategoryBudgets: (budgets: CategoryBudgets) => void;
  hydrateFinanceStore: (data: Partial<FinanceStoreData>) => void;
  resetFinance: () => void;
}

const defaultFinanceData: FinanceStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  transactions: INITIAL_TRANSACTIONS,
  assets: INITIAL_ASSETS,
  liabilities: INITIAL_LIABILITIES,
  monthlyBudget: INITIAL_MONTHLY_BUDGET,
  diningBudget: INITIAL_DINING_BUDGET,
  categoryBudgets: INITIAL_CATEGORY_BUDGETS,
};

export const useFinanceStore = create<FinanceStoreState>()(
  persist(
    (set) => ({
      ...defaultFinanceData,

      addTransaction: ({ type, category, amount, account, note, date }) =>
        set((state) => {
          const tx: FinanceTransaction = {
            id: `tx-${Date.now()}`,
            type,
            category,
            amount: Math.abs(Number(amount)),
            account: account.trim() || '招商银行',
            note: note.trim() || `${category}${type === 'income' ? '入账' : '消费'}`,
            date,
            createdAt: new Date().toISOString(),
          };
          return {
            transactions: [tx, ...state.transactions],
          };
        }),

      updateTransaction: (txId, patch) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === txId
              ? {
                  ...t,
                  ...patch,
                  amount:
                    typeof patch.amount === 'number'
                      ? Math.abs(Number(patch.amount))
                      : t.amount,
                }
              : t,
          ),
        })),

      deleteTransaction: (txId) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== txId),
        })),

      addAsset: (input) =>
        set((state) => ({
          assets: [
            ...state.assets,
            {
              id: `acc-${Date.now()}`,
              name: input.name.trim(),
              kind: input.kind,
              balance: Math.max(0, Number(input.balance)),
            },
          ],
        })),

      updateAsset: (assetId, patch) =>
        set((state) => ({
          assets: state.assets.map((a) =>
            a.id === assetId
              ? {
                  ...a,
                  ...patch,
                  balance:
                    typeof patch.balance === 'number'
                      ? Math.max(0, Number(patch.balance))
                      : a.balance,
                }
              : a,
          ),
        })),

      deleteAsset: (assetId) =>
        set((state) => ({
          assets: state.assets.filter((a) => a.id !== assetId),
        })),

      setLiabilities: (amount) =>
        set({ liabilities: Math.max(0, Number(amount)) }),

      setMonthlyBudget: (budget) =>
        set({ monthlyBudget: Math.max(100, Number(budget)) }),

      setCategoryBudgets: (budgets) =>
        set(() => {
          const total = Object.values(budgets).reduce((sum, val) => sum + Math.max(0, Number(val)), 0);
          return {
            categoryBudgets: budgets,
            diningBudget: Math.max(100, Number(budgets['餐饮']) || INITIAL_DINING_BUDGET),
            monthlyBudget: Math.max(100, total),
          };
        }),

      hydrateFinanceStore: (data) =>
        set({
          ...defaultFinanceData,
          ...data,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        }),

      resetFinance: () => set({ ...defaultFinanceData }),
    }),
    {
      name: 'lifeos-finance-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<FinanceStoreData>('finance', defaultFinanceData, {
        1: migrateFinanceV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        transactions: state.transactions,
        assets: state.assets,
        liabilities: state.liabilities,
        monthlyBudget: state.monthlyBudget,
        diningBudget: state.diningBudget,
        categoryBudgets: state.categoryBudgets,
      }),
    },
  ),
);
