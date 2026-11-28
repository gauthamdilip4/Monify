export type TransactionType = 'income' | 'expense';

export type DefaultExpenseCategory =
  | 'Food'
  | 'Transport'
  | 'Transportation'
  | 'Rent'
  | 'Shopping'
  | 'Bills'
  | 'Entertainment'
  | 'Health'
  | 'Healthcare'
  | 'Education'
  | 'Savings'
  | 'Other';

export type DefaultIncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Dividends'
  | 'Bonus'
  | 'Other';

export type ExpenseCategory = string;
export type IncomeCategory = string;
export type TransactionCategory = string;

export type PaymentMethod =
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Bank Transfer'
  | 'Cash'
  | 'Net Banking';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ThemeMode = 'dark' | 'light';

export type NavPage =
  | 'overview'
  | 'transactions'
  | 'budgets'
  | 'analytics'
  | 'goals'
  | 'profile'
  | 'settings';

export type DateFilterPreset = 'all' | 'this-month' | 'last-month' | 'last-3-months' | 'custom';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  description: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  category: ExpenseCategory;
  limit: number;
  month: string; // YYYY-MM or 'monthly' recurring
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM-DD
  category: 'Laptop' | 'Emergency' | 'Vacation' | 'Education' | 'Vehicle' | 'Home' | 'Other';
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
}

export interface PersistedFinanceState {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  currency: CurrencyCode;
  theme: ThemeMode;
  openingBalance: number;
  overallMonthlyBudget: number;
  customExpenseCategories: string[];
  customIncomeCategories: string[];
  profile: UserProfile;
  dismissedAlertIds: string[];
}

export interface TransactionFilters {
  search: string;
  category: string; // 'All' or category
  type: 'all' | TransactionType;
  datePreset: DateFilterPreset;
  startDate?: string;
  endDate?: string;
  sortBy: 'date' | 'amount';
  sortOrder: 'asc' | 'desc';
}

export interface BudgetStatus {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
}

export interface OverallBudgetStatus {
  limit: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: 'warning' | 'exceeded' | 'info';
  category?: ExpenseCategory;
  percentage?: number;
}

export interface FinancialInsight {
  id: string;
  title: string;
  value: string;
  detail: string;
  tone: 'positive' | 'negative' | 'warning' | 'neutral';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}
