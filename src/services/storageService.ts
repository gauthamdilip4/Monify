import type { PersistedFinanceState } from '../types/finance';

export const STORAGE_KEY = 'monify_finance_state_v1';
export const THEME_PREF_KEY = 'monify_theme_pref_v1';
export const LOCAL_MODE_KEY = 'monify_local_mode_v1';

export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_monify_user_1795830832698.jpg';

export function loadThemePreference(): 'dark' | 'light' {
  try {
    const val = window.localStorage.getItem(THEME_PREF_KEY);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemePreference(theme: 'dark' | 'light'): void {
  try {
    window.localStorage.setItem(THEME_PREF_KEY, theme);
  } catch {
    // Ignore storage restriction
  }
}

function padMonth(date: Date, monthOffset: number, day: number): string {
  const d = new Date(date.getFullYear(), date.getMonth() + monthOffset, day);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function createDemoState(referenceDate: Date = new Date()): PersistedFinanceState {
  const m0 = 0; // current month
  const m1 = -1;
  const m2 = -2;
  const m3 = -3;
  const m4 = -4;
  const m5 = -5;

  return {
    currency: 'INR',
    theme: loadThemePreference(),
    openingBalance: 0,
    overallMonthlyBudget: 90000,
    customExpenseCategories: [],
    customIncomeCategories: [],
    dismissedAlertIds: [],
    profile: {
      name: 'Aarav Mehta',
      email: 'aarav.mehta@monify.app',
      role: 'Personal Account',
      avatarUrl: DEFAULT_AVATAR_URL,
    },
    transactions: [
      // Current Month
      {
        id: 'tx-101',
        title: 'Product Design Salary',
        amount: 145000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m0, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-11-01T09:00:00.000Z',
      },
      {
        id: 'tx-102',
        title: 'Design Advisory Retainer',
        amount: 28000,
        type: 'income',
        category: 'Freelance',
        date: padMonth(referenceDate, m0, 12),
        paymentMethod: 'Bank Transfer',
        description: 'Fintech sprint consultation',
        createdAt: '2026-11-12T14:30:00.000Z',
      },
      {
        id: 'tx-103',
        title: 'House Rent & Maintenance',
        amount: 32000,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m0, 3),
        paymentMethod: 'Net Banking',
        description: 'Apartment lease & society maintenance',
        createdAt: '2026-11-03T10:15:00.000Z',
      },
      {
        id: 'tx-104',
        title: 'Fresh Harvest Groceries',
        amount: 8450,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m0, 6),
        paymentMethod: 'UPI',
        description: 'Weekly produce, pantry staples, and coffee',
        createdAt: '2026-11-06T18:40:00.000Z',
      },
      {
        id: 'tx-105',
        title: 'Blue Tokai & Team Lunch',
        amount: 4250,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m0, 15),
        paymentMethod: 'Credit Card',
        description: 'Coffee beans & client lunch',
        createdAt: '2026-11-15T13:20:00.000Z',
      },
      {
        id: 'tx-106',
        title: 'Metro Pass & Cab Rides',
        amount: 3800,
        type: 'expense',
        category: 'Transportation',
        date: padMonth(referenceDate, m0, 9),
        paymentMethod: 'UPI',
        description: 'Commute and airport transfer',
        createdAt: '2026-11-09T08:50:00.000Z',
      },
      {
        id: 'tx-107',
        title: 'Uniqlo Winter Essentials',
        amount: 9800,
        type: 'expense',
        category: 'Shopping',
        date: padMonth(referenceDate, m0, 14),
        paymentMethod: 'Credit Card',
        description: 'Jacket and knitwear',
        createdAt: '2026-11-14T17:10:00.000Z',
      },
      {
        id: 'tx-108',
        title: 'Annual Health Checkup',
        amount: 4900,
        type: 'expense',
        category: 'Healthcare',
        date: padMonth(referenceDate, m0, 18),
        paymentMethod: 'Debit Card',
        description: 'Preventive diagnostics & vitamins',
        createdAt: '2026-11-18T11:00:00.000Z',
      },
      {
        id: 'tx-109',
        title: 'Concert Tickets & Streaming',
        amount: 4600,
        type: 'expense',
        category: 'Entertainment',
        date: padMonth(referenceDate, m0, 20),
        paymentMethod: 'UPI',
        description: 'Live show & monthly subscriptions',
        createdAt: '2026-11-20T21:00:00.000Z',
      },
      {
        id: 'tx-110',
        title: 'System Design Course',
        amount: 6200,
        type: 'expense',
        category: 'Education',
        date: padMonth(referenceDate, m0, 22),
        paymentMethod: 'Credit Card',
        description: 'Online engineering workshop',
        createdAt: '2026-11-22T15:30:00.000Z',
      },

      // Month -1
      {
        id: 'tx-201',
        title: 'Product Design Salary',
        amount: 145000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m1, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-10-01T09:00:00.000Z',
      },
      {
        id: 'tx-202',
        title: 'Equity Index Dividend',
        amount: 11500,
        type: 'income',
        category: 'Dividends',
        date: padMonth(referenceDate, m1, 18),
        paymentMethod: 'Bank Transfer',
        description: 'Quarterly ETF payout',
        createdAt: '2026-10-18T12:00:00.000Z',
      },
      {
        id: 'tx-203',
        title: 'House Rent & Broadband',
        amount: 33400,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m1, 3),
        paymentMethod: 'Net Banking',
        description: 'Rent + fiber internet',
        createdAt: '2026-10-03T10:00:00.000Z',
      },
      {
        id: 'tx-204',
        title: 'Groceries & Dining',
        amount: 13200,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m1, 11),
        paymentMethod: 'UPI',
        description: 'Monthly groceries and weekend dinner',
        createdAt: '2026-10-11T19:00:00.000Z',
      },
      {
        id: 'tx-205',
        title: 'Fuel & Ride Shares',
        amount: 5400,
        type: 'expense',
        category: 'Transportation',
        date: padMonth(referenceDate, m1, 14),
        paymentMethod: 'UPI',
        description: 'City travel',
        createdAt: '2026-10-14T16:00:00.000Z',
      },
      {
        id: 'tx-206',
        title: 'Home Office Desk Lamp',
        amount: 6800,
        type: 'expense',
        category: 'Shopping',
        date: padMonth(referenceDate, m1, 21),
        paymentMethod: 'Credit Card',
        description: 'Workspace lighting upgrade',
        createdAt: '2026-10-21T14:00:00.000Z',
      },

      // Month -2
      {
        id: 'tx-301',
        title: 'Product Design Salary',
        amount: 140000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m2, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-09-01T09:00:00.000Z',
      },
      {
        id: 'tx-302',
        title: 'House Rent & Utilities',
        amount: 34200,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m2, 4),
        paymentMethod: 'Net Banking',
        description: 'Rent + electricity',
        createdAt: '2026-09-04T10:00:00.000Z',
      },
      {
        id: 'tx-303',
        title: 'Supermarket & Cafes',
        amount: 11800,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m2, 15),
        paymentMethod: 'UPI',
        description: 'Food & beverages',
        createdAt: '2026-09-15T18:00:00.000Z',
      },
      {
        id: 'tx-304',
        title: 'Cinema & Weekend Outing',
        amount: 5200,
        type: 'expense',
        category: 'Entertainment',
        date: padMonth(referenceDate, m2, 22),
        paymentMethod: 'Credit Card',
        description: 'IMAX and dinner',
        createdAt: '2026-09-22T21:00:00.000Z',
      },

      // Month -3
      {
        id: 'tx-401',
        title: 'Product Design Salary',
        amount: 140000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m3, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-08-01T09:00:00.000Z',
      },
      {
        id: 'tx-402',
        title: 'Performance Bonus',
        amount: 35000,
        type: 'income',
        category: 'Bonus',
        date: padMonth(referenceDate, m3, 15),
        paymentMethod: 'Bank Transfer',
        description: 'Mid-year performance award',
        createdAt: '2026-08-15T11:00:00.000Z',
      },
      {
        id: 'tx-403',
        title: 'Rent & Monthly Bills',
        amount: 33900,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m3, 5),
        paymentMethod: 'Net Banking',
        description: 'Fixed monthly housing',
        createdAt: '2026-08-05T10:00:00.000Z',
      },
      {
        id: 'tx-404',
        title: 'Groceries & Meal Prep',
        amount: 12100,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m3, 16),
        paymentMethod: 'UPI',
        description: 'Monthly food expenses',
        createdAt: '2026-08-16T18:00:00.000Z',
      },
      {
        id: 'tx-405',
        title: 'Noise Cancelling Headphones',
        amount: 18500,
        type: 'expense',
        category: 'Shopping',
        date: padMonth(referenceDate, m3, 20),
        paymentMethod: 'Credit Card',
        description: 'Work travel headphones',
        createdAt: '2026-08-20T15:00:00.000Z',
      },

      // Month -4
      {
        id: 'tx-501',
        title: 'Product Design Salary',
        amount: 135000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m4, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-07-01T09:00:00.000Z',
      },
      {
        id: 'tx-502',
        title: 'Rent & Utilities',
        amount: 33100,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m4, 3),
        paymentMethod: 'Net Banking',
        description: 'Housing & electricity',
        createdAt: '2026-07-03T10:00:00.000Z',
      },
      {
        id: 'tx-503',
        title: 'Groceries & Dining',
        amount: 10900,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m4, 14),
        paymentMethod: 'UPI',
        description: 'Monthly groceries',
        createdAt: '2026-07-14T19:00:00.000Z',
      },
      {
        id: 'tx-504',
        title: 'Train & Intercity Travel',
        amount: 6400,
        type: 'expense',
        category: 'Transportation',
        date: padMonth(referenceDate, m4, 22),
        paymentMethod: 'Debit Card',
        description: 'Weekend trip transit',
        createdAt: '2026-07-22T09:00:00.000Z',
      },

      // Month -5
      {
        id: 'tx-601',
        title: 'Product Design Salary',
        amount: 135000,
        type: 'income',
        category: 'Salary',
        date: padMonth(referenceDate, m5, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Monthly salary credit',
        createdAt: '2026-06-01T09:00:00.000Z',
      },
      {
        id: 'tx-602',
        title: 'Rent & Utilities',
        amount: 32500,
        type: 'expense',
        category: 'Bills',
        date: padMonth(referenceDate, m5, 4),
        paymentMethod: 'Net Banking',
        description: 'Housing & bills',
        createdAt: '2026-06-04T10:00:00.000Z',
      },
      {
        id: 'tx-603',
        title: 'Groceries & Restaurants',
        amount: 11400,
        type: 'expense',
        category: 'Food',
        date: padMonth(referenceDate, m5, 12),
        paymentMethod: 'UPI',
        description: 'Food expenses',
        createdAt: '2026-06-12T19:00:00.000Z',
      },
      {
        id: 'tx-604',
        title: 'Dental Care Visit',
        amount: 3800,
        type: 'expense',
        category: 'Healthcare',
        date: padMonth(referenceDate, m5, 19),
        paymentMethod: 'Debit Card',
        description: 'Routine dental checkup',
        createdAt: '2026-06-19T11:30:00.000Z',
      },
    ],
    budgets: [
      { id: 'bd-1', category: 'Food', limit: 15000, month: 'monthly' }, // 12700 spent -> 84.7% warning!
      { id: 'bd-2', category: 'Bills', limit: 35000, month: 'monthly' }, // 32000 spent -> 91.4% warning!
      { id: 'bd-3', category: 'Shopping', limit: 10000, month: 'monthly' }, // 9800 spent -> 98% warning!
      { id: 'bd-4', category: 'Transportation', limit: 8000, month: 'monthly' }, // 3800 spent -> 47.5%
      { id: 'bd-5', category: 'Entertainment', limit: 6000, month: 'monthly' }, // 4600 spent -> 76.7%
      { id: 'bd-6', category: 'Education', limit: 10000, month: 'monthly' }, // 6200 spent -> 62%
      { id: 'bd-7', category: 'Healthcare', limit: 7500, month: 'monthly' }, // 4900 spent -> 65.3%
    ],
    savingsGoals: [
      {
        id: 'sg-1',
        name: 'Emergency Reserve',
        targetAmount: 500000,
        savedAmount: 365000,
        targetDate: '2027-06-30',
        category: 'Emergency',
      },
      {
        id: 'sg-2',
        name: 'MacBook Pro Workstation',
        targetAmount: 240000,
        savedAmount: 168000,
        targetDate: '2027-03-15',
        category: 'Laptop',
      },
      {
        id: 'sg-3',
        name: 'Japan Autumn Trip',
        targetAmount: 180000,
        savedAmount: 72000,
        targetDate: '2027-10-10',
        category: 'Vacation',
      },
      {
        id: 'sg-4',
        name: 'Executive MBA Fund',
        targetAmount: 400000,
        savedAmount: 140000,
        targetDate: '2028-01-01',
        category: 'Education',
      },
    ],
  };
}

export function loadFinanceState(key: string = STORAGE_KEY): PersistedFinanceState {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const demo = createDemoState();
      saveFinanceState(demo, key);
      return demo;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedFinanceState>;
    const fallback = createDemoState();
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fallback.budgets,
      savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : fallback.savingsGoals,
      currency: parsed.currency ?? fallback.currency,
      theme: parsed.theme === 'light' ? 'light' : parsed.theme === 'dark' ? 'dark' : loadThemePreference(),
      openingBalance: typeof parsed.openingBalance === 'number' ? parsed.openingBalance : 0,
      overallMonthlyBudget:
        typeof parsed.overallMonthlyBudget === 'number' && parsed.overallMonthlyBudget >= 0
          ? parsed.overallMonthlyBudget
          : fallback.overallMonthlyBudget,
      customExpenseCategories: Array.isArray(parsed.customExpenseCategories)
        ? parsed.customExpenseCategories
        : [],
      customIncomeCategories: Array.isArray(parsed.customIncomeCategories)
        ? parsed.customIncomeCategories
        : [],
      profile: parsed.profile?.name ? parsed.profile : fallback.profile,
      dismissedAlertIds: Array.isArray(parsed.dismissedAlertIds) ? parsed.dismissedAlertIds : [],
    };
  } catch {
    return createDemoState();
  }
}

export function saveFinanceState(state: PersistedFinanceState, key: string = STORAGE_KEY): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted storage modes
  }
}

export function getUserCacheKey(uid: string): string {
  return `${STORAGE_KEY}_uid_${uid}`;
}
