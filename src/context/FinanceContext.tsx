import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Budget,
  BudgetStatus,
  CurrencyCode,
  FinancialInsight,
  NavPage,
  NotificationItem,
  PersistedFinanceState,
  SavingsGoal,
  ThemeMode,
  ToastMessage,
  Transaction,
  TransactionType,
  UserProfile,
} from '../types/finance';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  calculateBudgetStatuses,
  calculateSummaryMetrics,
  generateBudgetAlerts,
  generateFinancialInsights,
  generateMonthlyReportText,
  transactionsToCsv,
  type SummaryMetrics,
} from '../utils/finance';
import { getMonthKey, getTodayIsoDate } from '../utils/formatters';
import { isValidCategoryName, sanitizeString } from '../utils/validation';
import { useAuth } from './AuthContext';
import {
  clearUserFinancialData,
  createBudgetDoc,
  createGoalDoc,
  createTransactionDoc,
  deleteBudgetDoc,
  deleteGoalDoc,
  deleteTransactionDoc,
  seedSamplePortfolioForUser,
  subscribeToBudgets,
  subscribeToGoals,
  subscribeToTransactions,
  subscribeToUserDocument,
  updateBudgetDoc,
  updateGoalDoc,
  updateTransactionDoc,
  updateUserSettingsDoc,
} from '../services/firestoreService';
import { DEFAULT_AVATAR_URL } from '../services/storageService';

interface FinanceContextValue {
  state: PersistedFinanceState;
  dataLoading: boolean;
  dataError: string | null;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  expenseCategories: string[];
  incomeCategories: string[];
  summary: SummaryMetrics;
  budgetStatuses: BudgetStatus[];
  notifications: NotificationItem[];
  insights: FinancialInsight[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (id: string, tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  updateBudget: (id: string, limit: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => Promise<void>;
  updateGoal: (id: string, goal: Omit<SavingsGoal, 'id'>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  contributeToGoal: (id: string, amount: number) => Promise<void>;
  setCurrency: (currency: CurrencyCode) => Promise<void>;
  toggleTheme: () => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
  setOpeningBalance: (amount: number) => Promise<void>;
  addCustomCategory: (type: TransactionType, name: string) => Promise<string | null>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  dismissNotification: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  exportTransactionsCsv: (rows?: Transaction[]) => void;
  downloadMonthlyReport: (monthKey?: string) => void;
  resetDemoData: () => Promise<void>;
  clearAllData: () => Promise<void>;
  openAddTransactionModal: () => void;
  closeTransactionModal: () => void;
  editingTransaction: Transaction | null;
  openEditTransactionModal: (tx: Transaction) => void;
  isTransactionModalOpen: boolean;
  viewingTransaction: Transaction | null;
  openTransactionDetails: (tx: Transaction) => void;
  closeTransactionDetails: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function makeToastId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getActionErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          return 'Firestore permission denied. Verify you are signed in and try again.';
        }
        return parsed.error;
      }
    } catch {
      return err.message;
    }
  }
  return fallback;
}

const EMPTY_STATE: PersistedFinanceState = {
  transactions: [],
  budgets: [],
  savingsGoals: [],
  currency: 'INR',
  theme: 'dark',
  openingBalance: 0,
  customExpenseCategories: [],
  customIncomeCategories: [],
  profile: {
    name: 'MONIFY User',
    email: '',
    role: 'Personal Account',
    avatarUrl: DEFAULT_AVATAR_URL,
  },
  dismissedAlertIds: [],
};

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [openingBalance, setOpeningBalanceState] = useState<number>(0);
  const [customExpenseCategories, setCustomExpenseCategories] = useState<string[]>([]);
  const [customIncomeCategories, setCustomIncomeCategories] = useState<string[]>([]);
  const [profile, setProfile] = useState<UserProfile>(EMPTY_STATE.profile);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = makeToastId();
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Subscribe strictly to authenticated user's Firestore collections
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setBudgets([]);
      setSavingsGoals([]);
      setCurrencyState('INR');
      setOpeningBalanceState(0);
      setCustomExpenseCategories([]);
      setCustomIncomeCategories([]);
      setProfile(EMPTY_STATE.profile);
      setDismissedAlertIds([]);
      setDataLoading(false);
      setDataError(null);
      setActivePage('overview');
      setGlobalSearch('');
      setViewingTransaction(null);
      setEditingTransaction(null);
      setIsTransactionModalOpen(false);
      return;
    }

    setDataLoading(true);
    setDataError(null);
    setProfile({
      name: user.displayName || user.email?.split('@')[0] || 'MONIFY User',
      email: user.email || '',
      role: 'Personal Account',
      avatarUrl: user.photoURL || DEFAULT_AVATAR_URL,
    });

    const settled = { user: false, tx: false, bd: false, sg: false };
    const markSettled = (key: keyof typeof settled) => {
      settled[key] = true;
      if (settled.user && settled.tx && settled.bd && settled.sg) {
        setDataLoading(false);
      }
    };

    const handleSubError = (err: Error) => {
      setDataError(err.message);
      setDataLoading(false);
    };

    const unsubUser = subscribeToUserDocument(
      user.uid,
      (docData) => {
        setProfile({
          name: docData.name,
          email: docData.email,
          role: docData.role,
          avatarUrl: docData.avatarUrl,
        });
        setCurrencyState(docData.currency);
        setThemeState(docData.theme);
        setOpeningBalanceState(docData.openingBalance);
        setCustomExpenseCategories(docData.customExpenseCategories);
        setCustomIncomeCategories(docData.customIncomeCategories);
        setDismissedAlertIds(docData.dismissedAlertIds);
        markSettled('user');
      },
      handleSubError
    );

    const unsubTx = subscribeToTransactions(
      user.uid,
      (items) => {
        setTransactions(items);
        markSettled('tx');
      },
      handleSubError
    );

    const unsubBd = subscribeToBudgets(
      user.uid,
      (items) => {
        setBudgets(items);
        markSettled('bd');
      },
      handleSubError
    );

    const unsubSg = subscribeToGoals(
      user.uid,
      (items) => {
        setSavingsGoals(items);
        markSettled('sg');
      },
      handleSubError
    );

    const timer = window.setTimeout(() => setDataLoading(false), 2200);

    return () => {
      window.clearTimeout(timer);
      unsubUser();
      unsubTx();
      unsubBd();
      unsubSg();
    };
  }, [user]);

  const expenseCategories = useMemo(
    () => Array.from(new Set([...EXPENSE_CATEGORIES, ...customExpenseCategories])),
    [customExpenseCategories]
  );

  const incomeCategories = useMemo(
    () => Array.from(new Set([...INCOME_CATEGORIES, ...customIncomeCategories])),
    [customIncomeCategories]
  );

  const state: PersistedFinanceState = useMemo(
    () => ({
      transactions,
      budgets,
      savingsGoals,
      currency,
      theme,
      openingBalance,
      customExpenseCategories,
      customIncomeCategories,
      profile,
      dismissedAlertIds,
    }),
    [
      transactions,
      budgets,
      savingsGoals,
      currency,
      theme,
      openingBalance,
      customExpenseCategories,
      customIncomeCategories,
      profile,
      dismissedAlertIds,
    ]
  );

  const currentMonth = getMonthKey();

  const summary = useMemo(
    () => calculateSummaryMetrics(transactions, savingsGoals, new Date(), openingBalance),
    [transactions, savingsGoals, openingBalance]
  );

  const budgetStatuses = useMemo(
    () => calculateBudgetStatuses(budgets, transactions, currentMonth),
    [budgets, transactions, currentMonth]
  );

  const notifications = useMemo(() => {
    const allAlerts = generateBudgetAlerts(budgetStatuses, currency);
    return allAlerts.filter((a) => !dismissedAlertIds.includes(a.id));
  }, [budgetStatuses, currency, dismissedAlertIds]);

  const insights = useMemo(
    () => generateFinancialInsights(transactions, budgets, savingsGoals, currency),
    [transactions, budgets, savingsGoals, currency]
  );

  const openAddTransactionModal = useCallback(() => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(true);
  }, []);

  const openEditTransactionModal = useCallback((tx: Transaction) => {
    setViewingTransaction(null);
    setEditingTransaction(tx);
    setIsTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setIsTransactionModalOpen(false);
    setEditingTransaction(null);
  }, []);

  const openTransactionDetails = useCallback((tx: Transaction) => {
    setViewingTransaction(tx);
  }, []);

  const closeTransactionDetails = useCallback(() => {
    setViewingTransaction(null);
  }, []);

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (!user) return;
      try {
        await createTransactionDoc(user.uid, tx);
        if (dismissedAlertIds.some((id) => id.endsWith(`-${tx.category}`))) {
          await updateUserSettingsDoc(user.uid, {
            dismissedAlertIds: dismissedAlertIds.filter(
              (id) => !id.endsWith(`-${tx.category}`)
            ),
          });
        }
        pushToast({
          title: `${tx.type === 'income' ? 'Income' : 'Expense'} added`,
          description: tx.title,
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to add transaction',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, dismissedAlertIds, pushToast]
  );

  const updateTransaction = useCallback(
    async (id: string, tx: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (!user) return;
      try {
        await updateTransactionDoc(user.uid, id, tx);
        pushToast({
          title: 'Transaction updated',
          description: tx.title,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to update transaction',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (!user) return;
      const target = transactions.find((t) => t.id === id);
      try {
        await deleteTransactionDoc(user.uid, id);
        if (viewingTransaction?.id === id) {
          setViewingTransaction(null);
        }
        pushToast({
          title: 'Transaction removed',
          description: target?.title,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to delete transaction',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, transactions, viewingTransaction, pushToast]
  );

  const addBudget = useCallback(
    async (budget: Omit<Budget, 'id'>) => {
      if (!user) return;
      try {
        const exists = budgets.find((b) => b.category === budget.category);
        if (exists) {
          await updateBudgetDoc(user.uid, exists.id, budget.limit);
          pushToast({
            title: 'Budget limit updated',
            description: `${budget.category} monthly limit updated.`,
            variant: 'info',
          });
          return;
        }
        await createBudgetDoc(user.uid, budget);
        pushToast({
          title: 'Budget created',
          description: `${budget.category} budget is now active.`,
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to save budget',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, budgets, pushToast]
  );

  const updateBudget = useCallback(
    async (id: string, limit: number) => {
      if (!user) return;
      try {
        await updateBudgetDoc(user.uid, id, limit);
        if (dismissedAlertIds.length > 0) {
          await updateUserSettingsDoc(user.uid, { dismissedAlertIds: [] });
        }
        pushToast({
          title: 'Budget updated',
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to update budget',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, dismissedAlertIds, pushToast]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      if (!user) return;
      const target = budgets.find((b) => b.id === id);
      try {
        await deleteBudgetDoc(user.uid, id);
        pushToast({
          title: 'Budget deleted',
          description: target?.category,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to delete budget',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, budgets, pushToast]
  );

  const addGoal = useCallback(
    async (goal: Omit<SavingsGoal, 'id'>) => {
      if (!user) return;
      try {
        await createGoalDoc(user.uid, goal);
        pushToast({
          title: 'Savings goal created',
          description: goal.name,
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to create goal',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const updateGoal = useCallback(
    async (id: string, goal: Omit<SavingsGoal, 'id'>) => {
      if (!user) return;
      try {
        await updateGoalDoc(user.uid, id, goal);
        pushToast({
          title: 'Savings goal updated',
          description: goal.name,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to update goal',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (!user) return;
      const target = savingsGoals.find((g) => g.id === id);
      try {
        await deleteGoalDoc(user.uid, id);
        pushToast({
          title: 'Goal deleted',
          description: target?.name,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to delete goal',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, savingsGoals, pushToast]
  );

  const contributeToGoal = useCallback(
    async (id: string, amount: number) => {
      if (!user) return;
      const target = savingsGoals.find((g) => g.id === id);
      if (!target || amount <= 0) return;
      try {
        await updateGoalDoc(user.uid, id, {
          name: target.name,
          targetAmount: target.targetAmount,
          savedAmount: target.savedAmount + amount,
          targetDate: target.targetDate,
          category: target.category,
        });
        pushToast({
          title: 'Funds added to goal',
          description: target.name,
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to add funds',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, savingsGoals, pushToast]
  );

  const setCurrency = useCallback(
    async (nextCurrency: CurrencyCode) => {
      setCurrencyState(nextCurrency);
      if (!user) return;
      try {
        await updateUserSettingsDoc(user.uid, { currency: nextCurrency });
        pushToast({
          title: `Currency set to ${nextCurrency}`,
          variant: 'info',
        });
      } catch (err) {
        pushToast({
          title: 'Could not save currency preference',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const setTheme = useCallback(
    async (nextTheme: ThemeMode) => {
      setThemeState(nextTheme);
      if (!user) return;
      try {
        await updateUserSettingsDoc(user.uid, { theme: nextTheme });
      } catch {
        // Non-blocking theme preference update
      }
    },
    [user]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    await setTheme(nextTheme);
  }, [theme, setTheme]);

  const setOpeningBalance = useCallback(
    async (amount: number) => {
      if (!user || !Number.isFinite(amount)) return;
      const rounded = Math.round(amount * 100) / 100;
      setOpeningBalanceState(rounded);
      try {
        await updateUserSettingsDoc(user.uid, { openingBalance: rounded });
        pushToast({
          title: 'Opening balance updated',
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Could not save opening balance',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const addCustomCategory = useCallback(
    async (type: TransactionType, rawName: string): Promise<string | null> => {
      if (!user) return null;
      const clean = sanitizeString(rawName, 40);
      if (!isValidCategoryName(clean)) {
        pushToast({
          title: 'Invalid category name',
          description: 'Use 1-40 letters, numbers, spaces, or & / _ - characters.',
          variant: 'error',
        });
        return null;
      }

      const existing = type === 'income' ? incomeCategories : expenseCategories;
      const duplicate = existing.find((c) => c.toLowerCase() === clean.toLowerCase());
      if (duplicate) {
        return duplicate;
      }

      const list = type === 'income' ? customIncomeCategories : customExpenseCategories;
      if (list.length >= 25) {
        pushToast({
          title: 'Category limit reached',
          description: 'You can create up to 25 custom categories per type.',
          variant: 'warning',
        });
        return null;
      }

      const nextList = [...list, clean];
      try {
        if (type === 'income') {
          setCustomIncomeCategories(nextList);
          await updateUserSettingsDoc(user.uid, { customIncomeCategories: nextList });
        } else {
          setCustomExpenseCategories(nextList);
          await updateUserSettingsDoc(user.uid, { customExpenseCategories: nextList });
        }
        pushToast({
          title: 'Category created',
          description: `${clean} added to ${type} categories.`,
          variant: 'success',
        });
        return clean;
      } catch (err) {
        pushToast({
          title: 'Failed to create category',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
        return null;
      }
    },
    [user, incomeCategories, expenseCategories, customIncomeCategories, customExpenseCategories, pushToast]
  );

  const updateProfile = useCallback(
    async (nextProfile: UserProfile) => {
      if (!user) return;
      try {
        await updateUserSettingsDoc(user.uid, {
          name: nextProfile.name,
          email: nextProfile.email,
          role: nextProfile.role,
          avatarUrl: nextProfile.avatarUrl,
        });
        pushToast({
          title: 'Profile saved',
          description: nextProfile.name,
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Failed to update profile',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [user, pushToast]
  );

  const dismissNotification = useCallback(
    async (id: string) => {
      const next = [...dismissedAlertIds, id].slice(-50);
      setDismissedAlertIds(next);
      if (!user) return;
      try {
        await updateUserSettingsDoc(user.uid, { dismissedAlertIds: next });
      } catch {
        // Ignore non-critical dismissal error
      }
    },
    [user, dismissedAlertIds]
  );

  const clearNotifications = useCallback(async () => {
    const next = notifications.map((n) => n.id).slice(0, 50);
    setDismissedAlertIds(next);
    if (!user) return;
    try {
      await updateUserSettingsDoc(user.uid, { dismissedAlertIds: next });
    } catch {
      // Ignore
    }
  }, [user, notifications]);

  const exportTransactionsCsv = useCallback(
    (rows?: Transaction[]) => {
      const target = rows ?? transactions;
      const csv = transactionsToCsv(target, currency);
      triggerFileDownload(
        `monify-transactions-${getTodayIsoDate()}.csv`,
        csv,
        'text/csv;charset=utf-8;'
      );
      pushToast({
        title: 'CSV exported',
        description: `${target.length} transaction${target.length === 1 ? '' : 's'} downloaded.`,
        variant: 'success',
      });
    },
    [transactions, currency, pushToast]
  );

  const downloadMonthlyReport = useCallback(
    (monthKey: string = currentMonth) => {
      const report = generateMonthlyReportText(
        transactions,
        budgets,
        savingsGoals,
        profile.name,
        currency,
        monthKey
      );
      triggerFileDownload(`monify-report-${monthKey}.txt`, report, 'text/plain;charset=utf-8;');
      pushToast({
        title: 'Monthly report downloaded',
        description: `Report for ${monthKey}`,
        variant: 'success',
      });
    },
    [transactions, budgets, savingsGoals, profile.name, currency, currentMonth, pushToast]
  );

  const resetDemoData = useCallback(async () => {
    if (!user) return;
    try {
      await seedSamplePortfolioForUser(user.uid);
      pushToast({
        title: 'Sample portfolio loaded',
        description: 'Added sample transactions, budgets, and goals to your account.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Could not load sample data',
        description: getActionErrorMessage(err, 'Please try again.'),
        variant: 'error',
      });
    }
  }, [user, pushToast]);

  const clearAllData = useCallback(async () => {
    if (!user) return;
    try {
      await clearUserFinancialData(user.uid);
      pushToast({
        title: 'All financial records cleared',
        description: 'Your personal ledger is now empty.',
        variant: 'warning',
      });
    } catch (err) {
      pushToast({
        title: 'Could not clear records',
        description: getActionErrorMessage(err, 'Please try again.'),
        variant: 'error',
      });
    }
  }, [user, pushToast]);

  return (
    <FinanceContext.Provider
      value={{
        state,
        dataLoading,
        dataError,
        activePage,
        setActivePage,
        globalSearch,
        setGlobalSearch,
        expenseCategories,
        incomeCategories,
        summary,
        budgetStatuses,
        notifications,
        insights,
        toasts,
        dismissToast,
        pushToast,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeToGoal,
        setCurrency,
        toggleTheme,
        setTheme,
        setOpeningBalance,
        addCustomCategory,
        updateProfile,
        dismissNotification,
        clearNotifications,
        exportTransactionsCsv,
        downloadMonthlyReport,
        resetDemoData,
        clearAllData,
        openAddTransactionModal,
        closeTransactionModal,
        editingTransaction,
        openEditTransactionModal,
        isTransactionModalOpen,
        viewingTransaction,
        openTransactionDetails,
        closeTransactionDetails,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return ctx;
}
