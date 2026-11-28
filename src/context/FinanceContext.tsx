import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Budget,
  BudgetStatus,
  CurrencyCode,
  FinancialInsight,
  NavPage,
  NotificationItem,
  OverallBudgetStatus,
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
  calculateOverallBudgetStatus,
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
import { checkFirestoreConnection } from '../lib/firebase';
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
import {
  DEFAULT_AVATAR_URL,
  STORAGE_KEY,
  createDemoState,
  getUserCacheKey,
  loadFinanceState,
  loadThemePreference,
  saveFinanceState,
  saveThemePreference,
} from '../services/storageService';

export type StorageMode = 'cloud' | 'local' | 'offline-fallback';

interface FinanceContextValue {
  state: PersistedFinanceState;
  storageMode: StorageMode;
  dataLoading: boolean;
  dataError: string | null;
  retryCloudSync: () => Promise<void>;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  expenseCategories: string[];
  incomeCategories: string[];
  summary: SummaryMetrics;
  overallBudgetStatus: OverallBudgetStatus;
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
  setOverallMonthlyBudget: (limit: number) => Promise<void>;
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

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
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
  theme: loadThemePreference(),
  openingBalance: 0,
  overallMonthlyBudget: 0,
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
  const { user, localMode } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
  const [theme, setThemeState] = useState<ThemeMode>(loadThemePreference);
  const [openingBalance, setOpeningBalanceState] = useState<number>(0);
  const [overallMonthlyBudget, setOverallMonthlyBudgetState] = useState<number>(0);
  const [customExpenseCategories, setCustomExpenseCategories] = useState<string[]>([]);
  const [customIncomeCategories, setCustomIncomeCategories] = useState<string[]>([]);
  const [profile, setProfile] = useState<UserProfile>(EMPTY_STATE.profile);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  const [storageMode, setStorageMode] = useState<StorageMode>('cloud');
  const [localHydrated, setLocalHydrated] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [syncAttempt, setSyncAttempt] = useState(0);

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

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const applyPersistedState = useCallback((loaded: PersistedFinanceState) => {
    setTransactions(loaded.transactions);
    setBudgets(loaded.budgets);
    setSavingsGoals(loaded.savingsGoals);
    setCurrencyState(loaded.currency);
    setThemeState(loaded.theme);
    setOpeningBalanceState(loaded.openingBalance);
    setOverallMonthlyBudgetState(loaded.overallMonthlyBudget ?? 0);
    setCustomExpenseCategories(loaded.customExpenseCategories);
    setCustomIncomeCategories(loaded.customIncomeCategories);
    setProfile(loaded.profile);
    setDismissedAlertIds(loaded.dismissedAlertIds);
  }, []);

  const state: PersistedFinanceState = useMemo(
    () => ({
      transactions,
      budgets,
      savingsGoals,
      currency,
      theme,
      openingBalance,
      overallMonthlyBudget,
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
      overallMonthlyBudget,
      customExpenseCategories,
      customIncomeCategories,
      profile,
      dismissedAlertIds,
    ]
  );

  // Persist local state or cached cloud state only after hydration completes
  useEffect(() => {
    if (localMode && !user) {
      if (localHydrated) {
        saveFinanceState(state, STORAGE_KEY);
      }
    } else if (user && storageMode === 'cloud' && !dataLoading) {
      saveFinanceState(state, getUserCacheKey(user.uid));
    }
  }, [state, localMode, localHydrated, user, storageMode, dataLoading]);

  // Listen to browser online/offline transitions
  useEffect(() => {
    if (!user) return;
    const handleOffline = () => {
      setStorageMode('offline-fallback');
      setDataError('You appear to be offline. Changes are safely cached in localStorage.');
    };
    const handleOnline = () => {
      setStorageMode('cloud');
      setDataError(null);
      setSyncAttempt((n) => n + 1);
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [user]);

  // Load local mode or subscribe to authenticated user's Firestore collections
  useEffect(() => {
    if (localMode && !user) {
      setStorageMode('local');
      setDataError(null);
      setDataLoading(false);
      const localState = loadFinanceState(STORAGE_KEY);
      applyPersistedState(localState);
      setLocalHydrated(true);
      return;
    }

    setLocalHydrated(false);

    if (!user) {
      setStorageMode('cloud');
      setTransactions([]);
      setBudgets([]);
      setSavingsGoals([]);
      setCurrencyState('INR');
      setOpeningBalanceState(0);
      setOverallMonthlyBudgetState(0);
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

    setStorageMode(navigator.onLine ? 'cloud' : 'offline-fallback');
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
      const msg = err.message || 'Unable to reach Firestore';
      const isNetworkOrOffline =
        !navigator.onLine ||
        msg.toLowerCase().includes('offline') ||
        msg.toLowerCase().includes('unavailable');

      if (isNetworkOrOffline) {
        setStorageMode('offline-fallback');
        const cached = window.localStorage.getItem(getUserCacheKey(user.uid));
        if (cached) {
          applyPersistedState(loadFinanceState(getUserCacheKey(user.uid)));
        }
        setDataError('Cloud sync unavailable — running on localStorage fallback.');
      } else {
        setDataError(msg);
      }
      setDataLoading(false);
    };

    const unsubUser = subscribeToUserDocument(
      user.uid,
      (docData) => {
        setStorageMode('cloud');
        setDataError(null);
        setProfile({
          name: docData.name,
          email: docData.email,
          role: docData.role,
          avatarUrl: docData.avatarUrl,
        });
        setCurrencyState(docData.currency);
        setThemeState(docData.theme);
        setOpeningBalanceState(docData.openingBalance);
        setOverallMonthlyBudgetState(docData.overallMonthlyBudget ?? 0);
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
  }, [user, localMode, syncAttempt, applyPersistedState]);

  const retryCloudSync = useCallback(async () => {
    if (!user) return;
    const online = await checkFirestoreConnection();
    if (online) {
      setStorageMode('cloud');
      setDataError(null);
      setSyncAttempt((n) => n + 1);
      pushToast({
        title: 'Cloud sync restored',
        description: 'Connected to Firebase Firestore.',
        variant: 'success',
      });
    } else {
      setStorageMode('offline-fallback');
      pushToast({
        title: 'Still offline',
        description: 'Continuing safely with localStorage persistence.',
        variant: 'warning',
      });
    }
  }, [user, pushToast]);

  const isLocalPersistenceActive = Boolean((localMode && !user) || storageMode === 'offline-fallback');

  const expenseCategories = useMemo(
    () => Array.from(new Set([...EXPENSE_CATEGORIES, ...customExpenseCategories])),
    [customExpenseCategories]
  );

  const incomeCategories = useMemo(
    () => Array.from(new Set([...INCOME_CATEGORIES, ...customIncomeCategories])),
    [customIncomeCategories]
  );

  const currentMonth = getMonthKey();

  const summary = useMemo(
    () => calculateSummaryMetrics(transactions, savingsGoals, new Date(), openingBalance),
    [transactions, savingsGoals, openingBalance]
  );

  const overallBudgetStatus = useMemo(
    () => calculateOverallBudgetStatus(transactions, overallMonthlyBudget, currentMonth),
    [transactions, overallMonthlyBudget, currentMonth]
  );

  const budgetStatuses = useMemo(
    () => calculateBudgetStatuses(budgets, transactions, currentMonth),
    [budgets, transactions, currentMonth]
  );

  const notifications = useMemo(() => {
    const allAlerts = generateBudgetAlerts(budgetStatuses, currency, overallBudgetStatus);
    return allAlerts.filter((a) => !dismissedAlertIds.includes(a.id));
  }, [budgetStatuses, currency, overallBudgetStatus, dismissedAlertIds]);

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
      if (isLocalPersistenceActive || !user) {
        const nextTx: Transaction = {
          ...tx,
          id: makeLocalId('tx'),
          createdAt: new Date().toISOString(),
        };
        setTransactions((prev) => [nextTx, ...prev]);
        setDismissedAlertIds((prev) =>
          prev.filter((id) => !id.endsWith(`-${tx.category}`) && !id.includes('overall-monthly'))
        );
        pushToast({
          title: `${tx.type === 'income' ? 'Income' : 'Expense'} added`,
          description: tx.title,
          variant: 'success',
        });
        return;
      }

      try {
        await createTransactionDoc(user.uid, tx);
        if (dismissedAlertIds.some((id) => id.endsWith(`-${tx.category}`) || id.includes('overall-monthly'))) {
          await updateUserSettingsDoc(user.uid, {
            dismissedAlertIds: dismissedAlertIds.filter(
              (id) => !id.endsWith(`-${tx.category}`) && !id.includes('overall-monthly')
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
    [isLocalPersistenceActive, user, dismissedAlertIds, pushToast]
  );

  const updateTransaction = useCallback(
    async (id: string, tx: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (isLocalPersistenceActive || !user) {
        setTransactions((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...tx } : item))
        );
        pushToast({
          title: 'Transaction updated',
          description: tx.title,
          variant: 'info',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, pushToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const target = transactions.find((t) => t.id === id);
      if (isLocalPersistenceActive || !user) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
        if (viewingTransaction?.id === id) {
          setViewingTransaction(null);
        }
        pushToast({
          title: 'Transaction removed',
          description: target?.title,
          variant: 'info',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, transactions, viewingTransaction, pushToast]
  );

  const addBudget = useCallback(
    async (budget: Omit<Budget, 'id'>) => {
      const exists = budgets.find((b) => b.category === budget.category);
      if (isLocalPersistenceActive || !user) {
        if (exists) {
          setBudgets((prev) =>
            prev.map((b) => (b.id === exists.id ? { ...b, limit: budget.limit } : b))
          );
          pushToast({
            title: 'Budget limit updated',
            description: `${budget.category} monthly limit updated.`,
            variant: 'info',
          });
        } else {
          setBudgets((prev) => [...prev, { ...budget, id: makeLocalId('bd') }]);
          pushToast({
            title: 'Budget created',
            description: `${budget.category} budget is now active.`,
            variant: 'success',
          });
        }
        return;
      }

      try {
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
    [isLocalPersistenceActive, user, budgets, pushToast]
  );

  const updateBudget = useCallback(
    async (id: string, limit: number) => {
      if (isLocalPersistenceActive || !user) {
        setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, limit } : b)));
        setDismissedAlertIds([]);
        pushToast({ title: 'Budget updated', variant: 'info' });
        return;
      }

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
    [isLocalPersistenceActive, user, dismissedAlertIds, pushToast]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      const target = budgets.find((b) => b.id === id);
      if (isLocalPersistenceActive || !user) {
        setBudgets((prev) => prev.filter((b) => b.id !== id));
        pushToast({
          title: 'Budget deleted',
          description: target?.category,
          variant: 'info',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, budgets, pushToast]
  );

  const setOverallMonthlyBudget = useCallback(
    async (limit: number) => {
      if (!Number.isFinite(limit) || limit < 0) return;
      const rounded = Math.round(limit);
      setOverallMonthlyBudgetState(rounded);

      if (isLocalPersistenceActive || !user) {
        setDismissedAlertIds((prev) => prev.filter((id) => !id.includes('overall-monthly')));
        pushToast({
          title: rounded > 0 ? 'Overall monthly budget saved' : 'Overall monthly budget cleared',
          variant: 'success',
        });
        return;
      }

      try {
        await updateUserSettingsDoc(user.uid, {
          overallMonthlyBudget: rounded,
          dismissedAlertIds: dismissedAlertIds.filter((id) => !id.includes('overall-monthly')),
        });
        pushToast({
          title: rounded > 0 ? 'Overall monthly budget saved' : 'Overall monthly budget cleared',
          variant: 'success',
        });
      } catch (err) {
        pushToast({
          title: 'Could not save monthly budget',
          description: getActionErrorMessage(err, 'Please try again.'),
          variant: 'error',
        });
      }
    },
    [isLocalPersistenceActive, user, dismissedAlertIds, pushToast]
  );

  const addGoal = useCallback(
    async (goal: Omit<SavingsGoal, 'id'>) => {
      if (isLocalPersistenceActive || !user) {
        setSavingsGoals((prev) => [...prev, { ...goal, id: makeLocalId('sg') }]);
        pushToast({
          title: 'Savings goal created',
          description: goal.name,
          variant: 'success',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, pushToast]
  );

  const updateGoal = useCallback(
    async (id: string, goal: Omit<SavingsGoal, 'id'>) => {
      if (isLocalPersistenceActive || !user) {
        setSavingsGoals((prev) => prev.map((g) => (g.id === id ? { ...goal, id } : g)));
        pushToast({
          title: 'Savings goal updated',
          description: goal.name,
          variant: 'info',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, pushToast]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const target = savingsGoals.find((g) => g.id === id);
      if (isLocalPersistenceActive || !user) {
        setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
        pushToast({
          title: 'Goal deleted',
          description: target?.name,
          variant: 'info',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, savingsGoals, pushToast]
  );

  const contributeToGoal = useCallback(
    async (id: string, amount: number) => {
      const target = savingsGoals.find((g) => g.id === id);
      if (!target || amount <= 0) return;

      if (isLocalPersistenceActive || !user) {
        setSavingsGoals((prev) =>
          prev.map((g) => (g.id === id ? { ...g, savedAmount: g.savedAmount + amount } : g))
        );
        pushToast({
          title: 'Funds added to goal',
          description: target.name,
          variant: 'success',
        });
        return;
      }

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
    [isLocalPersistenceActive, user, savingsGoals, pushToast]
  );

  const setCurrency = useCallback(
    async (nextCurrency: CurrencyCode) => {
      setCurrencyState(nextCurrency);
      if (isLocalPersistenceActive || !user) {
        pushToast({ title: `Currency set to ${nextCurrency}`, variant: 'info' });
        return;
      }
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
    [isLocalPersistenceActive, user, pushToast]
  );

  const setTheme = useCallback(
    async (nextTheme: ThemeMode) => {
      setThemeState(nextTheme);
      saveThemePreference(nextTheme);
      if (isLocalPersistenceActive || !user) return;
      try {
        await updateUserSettingsDoc(user.uid, { theme: nextTheme });
      } catch {
        // Non-blocking theme preference update
      }
    },
    [isLocalPersistenceActive, user]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    await setTheme(nextTheme);
  }, [theme, setTheme]);

  const setOpeningBalance = useCallback(
    async (amount: number) => {
      if (!Number.isFinite(amount)) return;
      const rounded = Math.round(amount * 100) / 100;
      setOpeningBalanceState(rounded);
      if (isLocalPersistenceActive || !user) {
        pushToast({ title: 'Opening balance updated', variant: 'success' });
        return;
      }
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
    [isLocalPersistenceActive, user, pushToast]
  );

  const addCustomCategory = useCallback(
    async (type: TransactionType, rawName: string): Promise<string | null> => {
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
      if (isLocalPersistenceActive || !user) {
        if (type === 'income') setCustomIncomeCategories(nextList);
        else setCustomExpenseCategories(nextList);
        pushToast({
          title: 'Category created',
          description: `${clean} added to ${type} categories.`,
          variant: 'success',
        });
        return clean;
      }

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
    [
      isLocalPersistenceActive,
      user,
      incomeCategories,
      expenseCategories,
      customIncomeCategories,
      customExpenseCategories,
      pushToast,
    ]
  );

  const updateProfile = useCallback(
    async (nextProfile: UserProfile) => {
      if (isLocalPersistenceActive || !user) {
        setProfile(nextProfile);
        pushToast({
          title: 'Profile saved',
          description: nextProfile.name,
          variant: 'success',
        });
        return;
      }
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
    [isLocalPersistenceActive, user, pushToast]
  );

  const dismissNotification = useCallback(
    async (id: string) => {
      const next = [...dismissedAlertIds, id].slice(-50);
      setDismissedAlertIds(next);
      if (isLocalPersistenceActive || !user) return;
      try {
        await updateUserSettingsDoc(user.uid, { dismissedAlertIds: next });
      } catch {
        // Ignore non-critical dismissal error
      }
    },
    [isLocalPersistenceActive, user, dismissedAlertIds]
  );

  const clearNotifications = useCallback(async () => {
    const next = notifications.map((n) => n.id).slice(0, 50);
    setDismissedAlertIds(next);
    if (isLocalPersistenceActive || !user) return;
    try {
      await updateUserSettingsDoc(user.uid, { dismissedAlertIds: next });
    } catch {
      // Ignore
    }
  }, [isLocalPersistenceActive, user, notifications]);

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
    if (isLocalPersistenceActive || !user) {
      const demo = createDemoState();
      applyPersistedState(demo);
      saveFinanceState(demo, STORAGE_KEY);
      pushToast({
        title: 'Sample portfolio loaded',
        description: 'Added sample transactions, budgets, and goals locally.',
        variant: 'success',
      });
      return;
    }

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
  }, [isLocalPersistenceActive, user, applyPersistedState, pushToast]);

  const clearAllData = useCallback(async () => {
    if (isLocalPersistenceActive || !user) {
      setTransactions([]);
      setBudgets([]);
      setSavingsGoals([]);
      setOverallMonthlyBudgetState(0);
      setDismissedAlertIds([]);
      pushToast({
        title: 'All financial records cleared',
        description: 'Your personal ledger is now empty.',
        variant: 'warning',
      });
      return;
    }

    try {
      await clearUserFinancialData(user.uid);
      await updateUserSettingsDoc(user.uid, { overallMonthlyBudget: 0 });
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
  }, [isLocalPersistenceActive, user, pushToast]);

  return (
    <FinanceContext.Provider
      value={{
        state,
        storageMode,
        dataLoading,
        dataError,
        retryCloudSync,
        activePage,
        setActivePage,
        globalSearch,
        setGlobalSearch,
        expenseCategories,
        incomeCategories,
        summary,
        overallBudgetStatus,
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
        setOverallMonthlyBudget,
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
