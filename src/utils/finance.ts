import type {
  Budget,
  BudgetStatus,
  CurrencyCode,
  ExpenseCategory,
  FinancialInsight,
  IncomeCategory,
  NotificationItem,
  OverallBudgetStatus,
  SavingsGoal,
  Transaction,
  TransactionFilters,
} from '../types/finance';
import { escapeCsvCell, formatCurrency, formatMonthLabel, getMonthKey } from './formatters';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transport',
  'Transportation',
  'Rent',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Healthcare',
  'Education',
  'Savings',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Dividends',
  'Bonus',
  'Other',
];

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#7957FF',
  Transport: '#22D3EE',
  Transportation: '#22D3EE',
  Rent: '#6366F1',
  Shopping: '#3985FF',
  Bills: '#F59E0B',
  Entertainment: '#EC4899',
  Health: '#10B981',
  Healthcare: '#10B981',
  Education: '#A855F7',
  Savings: '#14B8A6',
  Other: '#64748B',
  Salary: '#22C55E',
  Freelance: '#22D3EE',
  Investments: '#3985FF',
  Dividends: '#7957FF',
  Bonus: '#10B981',
};

const EXTRA_CATEGORY_PALETTE = [
  '#7957FF',
  '#3985FF',
  '#22D3EE',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#A855F7',
  '#14B8A6',
];

export function getCategoryColor(category: string): string {
  if (CATEGORY_COLORS[category]) return CATEGORY_COLORS[category];
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return EXTRA_CATEGORY_PALETTE[hash % EXTRA_CATEGORY_PALETTE.length];
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1 + deltaMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function calculatePercentChange(current: number, previous: number): number {
  if (previous === 0) {
    return current === 0 ? 0 : 100;
  }
  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(1));
}

export interface SummaryMetrics {
  openingBalance: number;
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  allocatedGoalSavings: number;
  currentMonthIncome: number;
  previousMonthIncome: number;
  currentMonthExpenses: number;
  previousMonthExpenses: number;
  incomeChangePct: number;
  expenseChangePct: number;
  balanceChangePct: number;
  savingsChangePct: number;
  savingsRatePct: number;
  sparklines: {
    balance: number[];
    income: number[];
    expenses: number[];
    savings: number[];
  };
}

export function calculateSummaryMetrics(
  transactions: Transaction[],
  savingsGoals: SavingsGoal[],
  referenceDate: Date = new Date(),
  openingBalance: number = 0
): SummaryMetrics {
  const currentMonth = getMonthKey(referenceDate);
  const previousMonth = shiftMonthKey(currentMonth, -1);

  let totalIncome = 0;
  let totalExpenses = 0;
  let currentMonthIncome = 0;
  let previousMonthIncome = 0;
  let currentMonthExpenses = 0;
  let previousMonthExpenses = 0;

  for (const tx of transactions) {
    const txMonth = tx.date.slice(0, 7);
    if (tx.type === 'income') {
      totalIncome += tx.amount;
      if (txMonth === currentMonth) currentMonthIncome += tx.amount;
      if (txMonth === previousMonth) previousMonthIncome += tx.amount;
    } else {
      totalExpenses += tx.amount;
      if (txMonth === currentMonth) currentMonthExpenses += tx.amount;
      if (txMonth === previousMonth) previousMonthExpenses += tx.amount;
    }
  }

  const netSavings = totalIncome - totalExpenses;
  const totalBalance = openingBalance + netSavings;
  const allocatedGoalSavings = savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0);
  const totalSavings = netSavings;

  const currentNet = currentMonthIncome - currentMonthExpenses;
  const previousNet = previousMonthIncome - previousMonthExpenses;

  const incomeChangePct = calculatePercentChange(currentMonthIncome, previousMonthIncome);
  const expenseChangePct = calculatePercentChange(currentMonthExpenses, previousMonthExpenses);
  const balanceChangePct = calculatePercentChange(currentNet, previousNet);
  const savingsRatePct =
    currentMonthIncome > 0
      ? Number((((currentMonthIncome - currentMonthExpenses) / currentMonthIncome) * 100).toFixed(1))
      : totalIncome > 0
      ? Number((((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(1))
      : 0;

  const series = buildIncomeExpenseSeries(transactions, 6, referenceDate);
  let runningBalance = openingBalance;
  const balanceSpark: number[] = [];
  const incomeSpark: number[] = [];
  const expenseSpark: number[] = [];
  const savingsSpark: number[] = [];

  for (const point of series) {
    runningBalance += point.income - point.expenses;
    balanceSpark.push(runningBalance);
    incomeSpark.push(point.income);
    expenseSpark.push(point.expenses);
    savingsSpark.push(point.income - point.expenses);
  }

  const lastSavings = savingsSpark[savingsSpark.length - 1] ?? 0;
  const prevSavings = savingsSpark[savingsSpark.length - 2] ?? 0;
  const savingsChangePct = calculatePercentChange(lastSavings, prevSavings);

  return {
    openingBalance,
    totalBalance,
    totalIncome,
    totalExpenses,
    totalSavings,
    allocatedGoalSavings,
    currentMonthIncome,
    previousMonthIncome,
    currentMonthExpenses,
    previousMonthExpenses,
    incomeChangePct,
    expenseChangePct,
    balanceChangePct,
    savingsChangePct,
    savingsRatePct,
    sparklines: {
      balance: balanceSpark,
      income: incomeSpark,
      expenses: expenseSpark,
      savings: savingsSpark,
    },
  };
}

export interface MonthlyFlowPoint {
  monthKey: string;
  label: string;
  income: number;
  expenses: number;
  savings: number;
  cumulativeSavings: number;
}

export function buildIncomeExpenseSeries(
  transactions: Transaction[],
  monthsCount: number = 6,
  referenceDate: Date = new Date()
): MonthlyFlowPoint[] {
  const currentMonth = getMonthKey(referenceDate);
  const buckets = new Map<string, { income: number; expenses: number }>();

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const key = shiftMonthKey(currentMonth, -i);
    buckets.set(key, { income: 0, expenses: 0 });
  }

  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (tx.type === 'income') {
      bucket.income += tx.amount;
    } else {
      bucket.expenses += tx.amount;
    }
  }

  let cumulative = 0;
  return Array.from(buckets.entries()).map(([monthKey, val]) => {
    const net = val.income - val.expenses;
    cumulative += net;
    return {
      monthKey,
      label: formatMonthLabel(monthKey).split(' ')[0],
      income: val.income,
      expenses: val.expenses,
      savings: Math.max(0, net),
      cumulativeSavings: cumulative,
    };
  });
}

export interface CategorySlice {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export function buildExpenseDistribution(
  transactions: Transaction[],
  monthKey?: string
): CategorySlice[] {
  const totals = new Map<string, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (monthKey && tx.date.slice(0, 7) !== monthKey) continue;
    totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Number(((amount / grandTotal) * 100).toFixed(1)),
      color: getCategoryColor(category),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
  referenceDate: Date = new Date()
): Transaction[] {
  const currentMonth = getMonthKey(referenceDate);
  const lastMonth = shiftMonthKey(currentMonth, -1);
  const threeMonthsAgoStart = `${shiftMonthKey(currentMonth, -2)}-01`;
  const searchLower = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) return false;
    if (filters.category !== 'All' && tx.category !== filters.category) return false;

    if (searchLower) {
      const hay = `${tx.title} ${tx.category} ${tx.paymentMethod} ${tx.description}`.toLowerCase();
      if (!hay.includes(searchLower)) return false;
    }

    if (filters.datePreset === 'this-month') {
      if (tx.date.slice(0, 7) !== currentMonth) return false;
    } else if (filters.datePreset === 'last-month') {
      if (tx.date.slice(0, 7) !== lastMonth) return false;
    } else if (filters.datePreset === 'last-3-months') {
      if (tx.date < threeMonthsAgoStart) return false;
    } else if (filters.datePreset === 'custom') {
      if (filters.startDate && tx.date < filters.startDate) return false;
      if (filters.endDate && tx.date > filters.endDate) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const dir = filters.sortOrder === 'asc' ? 1 : -1;
    if (filters.sortBy === 'amount') {
      return (a.amount - b.amount) * dir;
    }
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare * dir;
    return a.createdAt.localeCompare(b.createdAt) * dir;
  });
}

export function calculateBudgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  monthKey: string
): BudgetStatus[] {
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (tx.date.slice(0, 7) !== monthKey) continue;
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) ?? 0) + tx.amount);
  }

  return budgets.map((budget) => {
    const spent = spentByCategory.get(budget.category) ?? 0;
    const remaining = budget.limit - spent;
    const percentage = budget.limit > 0 ? Number(((spent / budget.limit) * 100).toFixed(1)) : 0;
    let status: BudgetStatus['status'] = 'normal';
    if (percentage >= 100) {
      status = 'exceeded';
    } else if (percentage >= 80) {
      status = 'warning';
    }
    return {
      budget,
      spent,
      remaining,
      percentage,
      status,
    };
  });
}

export function calculateOverallBudgetStatus(
  transactions: Transaction[],
  overallLimit: number,
  monthKey: string
): OverallBudgetStatus {
  let spent = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (tx.date.slice(0, 7) !== monthKey) continue;
    spent += tx.amount;
  }

  const limit = Math.max(0, overallLimit);
  const remaining = limit - spent;
  const percentage = limit > 0 ? Number(((spent / limit) * 100).toFixed(1)) : 0;
  let status: OverallBudgetStatus['status'] = 'normal';
  if (limit > 0 && percentage >= 100) {
    status = 'exceeded';
  } else if (limit > 0 && percentage >= 80) {
    status = 'warning';
  }

  return {
    limit,
    spent,
    remaining,
    percentage,
    status,
  };
}

export function generateBudgetAlerts(
  statuses: BudgetStatus[],
  currency: CurrencyCode,
  overallStatus?: OverallBudgetStatus
): NotificationItem[] {
  const alerts: NotificationItem[] = [];
  if (overallStatus && overallStatus.limit > 0) {
    if (overallStatus.status === 'exceeded') {
      alerts.push({
        id: 'budget-exceeded-overall-monthly',
        title: 'Overall monthly budget exceeded',
        message: `Spent ${formatCurrency(overallStatus.spent, currency)} of ${formatCurrency(overallStatus.limit, currency)} (${overallStatus.percentage}%).`,
        severity: 'exceeded',
        percentage: overallStatus.percentage,
      });
    } else if (overallStatus.status === 'warning') {
      alerts.push({
        id: 'budget-warning-overall-monthly',
        title: 'Overall monthly budget nearing limit',
        message: `Used ${overallStatus.percentage}% (${formatCurrency(overallStatus.spent, currency)} / ${formatCurrency(overallStatus.limit, currency)}).`,
        severity: 'warning',
        percentage: overallStatus.percentage,
      });
    }
  }
  for (const item of statuses) {
    if (item.status === 'exceeded') {
      alerts.push({
        id: `budget-exceeded-${item.budget.category}`,
        title: `${item.budget.category} budget exceeded`,
        message: `Spent ${formatCurrency(item.spent, currency)} of ${formatCurrency(item.budget.limit, currency)} (${item.percentage}%).`,
        severity: 'exceeded',
        category: item.budget.category,
        percentage: item.percentage,
      });
    } else if (item.status === 'warning') {
      alerts.push({
        id: `budget-warning-${item.budget.category}`,
        title: `${item.budget.category} nearing limit`,
        message: `Used ${item.percentage}% (${formatCurrency(item.spent, currency)} / ${formatCurrency(item.budget.limit, currency)}).`,
        severity: 'warning',
        category: item.budget.category,
        percentage: item.percentage,
      });
    }
  }
  return alerts;
}

export function generateFinancialInsights(
  transactions: Transaction[],
  budgets: Budget[],
  savingsGoals: SavingsGoal[],
  currency: CurrencyCode,
  referenceDate: Date = new Date()
): FinancialInsight[] {
  const currentMonth = getMonthKey(referenceDate);
  const summary = calculateSummaryMetrics(transactions, savingsGoals, referenceDate);
  const currentExpensesDistribution = buildExpenseDistribution(transactions, currentMonth);
  const fallbackDistribution =
    currentExpensesDistribution.length > 0
      ? currentExpensesDistribution
      : buildExpenseDistribution(transactions);
  const budgetStatuses = calculateBudgetStatuses(budgets, transactions, currentMonth);

  const insights: FinancialInsight[] = [];

  if (fallbackDistribution.length > 0) {
    const top = fallbackDistribution[0];
    insights.push({
      id: 'top-category',
      title: 'Highest Spending Category',
      value: `${top.category} (${top.percentage}%)`,
      detail: `${formatCurrency(top.amount, currency)} spent ${
        currentExpensesDistribution.length > 0 ? 'this month' : 'overall'
      }.`,
      tone: 'neutral',
    });
  } else {
    insights.push({
      id: 'top-category-empty',
      title: 'Highest Spending Category',
      value: 'No expenses yet',
      detail: 'Record an expense to see category concentration.',
      tone: 'neutral',
    });
  }

  const delta = summary.expenseChangePct;
  if (summary.previousMonthExpenses > 0 || summary.currentMonthExpenses > 0) {
    const direction = delta > 0 ? 'higher' : delta < 0 ? 'lower' : 'equal';
    insights.push({
      id: 'mom-spending',
      title: 'Monthly Spending Comparison',
      value:
        delta === 0
          ? 'Flat vs last month'
          : `${Math.abs(delta)}% ${direction}`,
      detail: `${formatCurrency(summary.currentMonthExpenses, currency)} vs ${formatCurrency(summary.previousMonthExpenses, currency)} last month.`,
      tone: delta > 10 ? 'negative' : delta < 0 ? 'positive' : 'neutral',
    });
  }

  const dayOfMonth = Math.max(1, referenceDate.getDate());
  const avgDaily = summary.currentMonthExpenses / dayOfMonth;
  insights.push({
    id: 'avg-daily',
    title: 'Average Daily Expense',
    value: formatCurrency(Math.round(avgDaily), currency),
    detail: `Averaged across ${dayOfMonth} day${dayOfMonth > 1 ? 's' : ''} in ${formatMonthLabel(currentMonth)}.`,
    tone: 'neutral',
  });

  insights.push({
    id: 'savings-rate',
    title: 'Monthly Savings Rate',
    value: `${summary.savingsRatePct}%`,
    detail:
      summary.savingsRatePct >= 20
        ? 'Above the 20% recommended savings benchmark.'
        : summary.currentMonthIncome === 0
        ? 'Add income entries this month to measure savings rate.'
        : 'Targeting 20%+ monthly savings strengthens long-term runway.',
    tone: summary.savingsRatePct >= 20 ? 'positive' : summary.savingsRatePct < 0 ? 'negative' : 'warning',
  });

  const warningCount = budgetStatuses.filter((b) => b.status !== 'normal').length;
  const exceededCount = budgetStatuses.filter((b) => b.status === 'exceeded').length;
  insights.push({
    id: 'budget-health',
    title: 'Budget Adherence',
    value:
      budgets.length === 0
        ? 'No budgets set'
        : exceededCount > 0
        ? `${exceededCount} over limit`
        : warningCount > 0
        ? `${warningCount} approaching 80%`
        : 'All budgets on track',
    detail:
      budgets.length === 0
        ? 'Set monthly category limits to unlock threshold alerts.'
        : `${budgets.length - warningCount} of ${budgets.length} categories within healthy limits.`,
    tone: exceededCount > 0 ? 'negative' : warningCount > 0 ? 'warning' : 'positive',
  });

  return insights;
}

export function transactionsToCsv(transactions: Transaction[], currency: CurrencyCode): string {
  const headers = [
    'Date',
    'Title',
    'Type',
    'Category',
    'Payment Method',
    `Amount (${currency})`,
    'Description',
  ];
  const rows = transactions.map((tx) =>
    [
      escapeCsvCell(tx.date),
      escapeCsvCell(tx.title),
      escapeCsvCell(tx.type),
      escapeCsvCell(tx.category),
      escapeCsvCell(tx.paymentMethod),
      escapeCsvCell(tx.type === 'expense' ? -tx.amount : tx.amount),
      escapeCsvCell(tx.description),
    ].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function generateMonthlyReportText(
  transactions: Transaction[],
  budgets: Budget[],
  savingsGoals: SavingsGoal[],
  ownerName: string,
  currency: CurrencyCode,
  monthKey: string
): string {
  const monthTx = transactions.filter((t) => t.date.slice(0, 7) === monthKey);
  const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const net = income - expenses;
  const distribution = buildExpenseDistribution(transactions, monthKey);
  const budgetStatuses = calculateBudgetStatuses(budgets, transactions, monthKey);

  const lines: string[] = [
    `MONIFY — MONTHLY FINANCIAL REPORT (${formatMonthLabel(monthKey)})`,
    `Account Holder: ${ownerName}`,
    `Currency: ${currency}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    '',
    '1. MONTHLY SUMMARY',
    `   Total Income:   ${formatCurrency(income, currency)}`,
    `   Total Expenses: ${formatCurrency(expenses, currency)}`,
    `   Net Cash Flow:  ${formatCurrency(net, currency, { showSign: true })}`,
    `   Transactions:   ${monthTx.length}`,
    '',
    '2. EXPENSE BREAKDOWN',
    ...(distribution.length > 0
      ? distribution.map(
          (d) => `   - ${d.category.padEnd(16)} ${formatCurrency(d.amount, currency).padEnd(14)} (${d.percentage}%)`
        )
      : ['   No expenses recorded for this month.']),
    '',
    '3. BUDGET PERFORMANCE',
    ...(budgetStatuses.length > 0
      ? budgetStatuses.map(
          (b) =>
            `   - ${b.budget.category.padEnd(16)} ${formatCurrency(b.spent, currency)} / ${formatCurrency(b.budget.limit, currency)} (${b.percentage}% - ${b.status.toUpperCase()})`
        )
      : ['   No budgets configured.']),
    '',
    '4. SAVINGS GOALS',
    ...(savingsGoals.length > 0
      ? savingsGoals.map((g) => {
          const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100)) : 0;
          return `   - ${g.name.padEnd(20)} ${formatCurrency(g.savedAmount, currency)} / ${formatCurrency(g.targetAmount, currency)} (${pct}%) Target: ${g.targetDate}`;
        })
      : ['   No savings goals created.']),
  ];

  return lines.join('\n');
}
