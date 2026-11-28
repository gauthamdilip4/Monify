import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExpenseDistribution,
  buildIncomeExpenseSeries,
  calculateBudgetStatuses,
  calculateOverallBudgetStatus,
  calculateSummaryMetrics,
  filterAndSortTransactions,
  generateBudgetAlerts,
  generateFinancialInsights,
  getCategoryColor,
  transactionsToCsv,
} from './finance';
import type { Budget, SavingsGoal, Transaction } from '../types/finance';

const refDate = new Date('2026-11-27T12:00:00Z');

const sampleTransactions: Transaction[] = [
  {
    id: '1',
    title: 'Monthly Salary',
    amount: 120000,
    type: 'income',
    category: 'Salary',
    date: '2026-11-01',
    paymentMethod: 'Bank Transfer',
    description: 'November payroll',
    createdAt: '2026-11-01T09:00:00Z',
  },
  {
    id: '2',
    title: 'Grocery Store',
    amount: 8500,
    type: 'expense',
    category: 'Food',
    date: '2026-11-10',
    paymentMethod: 'UPI',
    description: 'Weekly groceries',
    createdAt: '2026-11-10T18:00:00Z',
  },
  {
    id: '3',
    title: 'Electricity Bill',
    amount: 3500,
    type: 'expense',
    category: 'Bills',
    date: '2026-11-12',
    paymentMethod: 'Net Banking',
    description: 'Utility invoice',
    createdAt: '2026-11-12T10:00:00Z',
  },
  {
    id: '4',
    title: 'Previous Month Salary',
    amount: 100000,
    type: 'income',
    category: 'Salary',
    date: '2026-10-01',
    paymentMethod: 'Bank Transfer',
    description: 'October payroll',
    createdAt: '2026-10-01T09:00:00Z',
  },
  {
    id: '5',
    title: 'October Dining',
    amount: 10000,
    type: 'expense',
    category: 'Food',
    date: '2026-10-15',
    paymentMethod: 'Credit Card',
    description: 'Dining out',
    createdAt: '2026-10-15T20:00:00Z',
  },
];

const sampleBudgets: Budget[] = [
  { id: 'b1', category: 'Food', limit: 10000, month: 'monthly' }, // 85% -> warning
  { id: 'b2', category: 'Bills', limit: 3000, month: 'monthly' }, // 116.7% -> exceeded
  { id: 'b3', category: 'Shopping', limit: 8000, month: 'monthly' }, // 0% -> normal
];

const sampleGoals: SavingsGoal[] = [
  {
    id: 'g1',
    name: 'Emergency Fund',
    targetAmount: 300000,
    savedAmount: 150000,
    targetDate: '2027-06-01',
    category: 'Emergency',
  },
];

test('calculateSummaryMetrics computes totals, openingBalance, and month-over-month deltas accurately', () => {
  const summary = calculateSummaryMetrics(sampleTransactions, sampleGoals, refDate, 50000);
  assert.equal(summary.openingBalance, 50000);
  assert.equal(summary.totalIncome, 220000);
  assert.equal(summary.totalExpenses, 22000);
  assert.equal(summary.totalSavings, 198000);
  assert.equal(summary.totalBalance, 248000);
  assert.equal(summary.allocatedGoalSavings, 150000);
  assert.equal(summary.currentMonthIncome, 120000);
  assert.equal(summary.previousMonthIncome, 100000);
  assert.equal(summary.incomeChangePct, 20);
  assert.equal(summary.currentMonthExpenses, 12000);
  assert.equal(summary.previousMonthExpenses, 10000);
  assert.equal(summary.expenseChangePct, 20);
  assert.equal(summary.savingsRatePct, 90);
});

test('buildIncomeExpenseSeries aggregates monthly buckets in chronological order', () => {
  const series = buildIncomeExpenseSeries(sampleTransactions, 3, refDate);
  assert.equal(series.length, 3);
  assert.equal(series[0].monthKey, '2026-09');
  assert.equal(series[1].monthKey, '2026-10');
  assert.equal(series[1].income, 100000);
  assert.equal(series[1].expenses, 10000);
  assert.equal(series[2].monthKey, '2026-11');
  assert.equal(series[2].income, 120000);
  assert.equal(series[2].expenses, 12000);
});

test('buildExpenseDistribution computes category percentages summing to 100%', () => {
  const dist = buildExpenseDistribution(sampleTransactions, '2026-11');
  assert.equal(dist.length, 2);
  assert.equal(dist[0].category, 'Food');
  assert.equal(dist[0].amount, 8500);
  assert.equal(dist[1].category, 'Bills');
  assert.equal(dist[1].amount, 3500);
  const sumPct = dist.reduce((s, d) => s + d.percentage, 0);
  assert.ok(Math.abs(sumPct - 100) < 0.2);
});

test('calculateBudgetStatuses and generateBudgetAlerts detect 80% warning and 100% exceeded', () => {
  const statuses = calculateBudgetStatuses(sampleBudgets, sampleTransactions, '2026-11');
  assert.equal(statuses[0].status, 'warning');
  assert.equal(statuses[0].percentage, 85);
  assert.equal(statuses[1].status, 'exceeded');
  assert.equal(statuses[2].status, 'normal');

  const alerts = generateBudgetAlerts(statuses, 'INR');
  assert.equal(alerts.length, 2);
  assert.equal(alerts[0].severity, 'warning');
  assert.equal(alerts[1].severity, 'exceeded');
});

test('filterAndSortTransactions filters by search, category, type, and sorts properly', () => {
  const filtered = filterAndSortTransactions(
    sampleTransactions,
    {
      search: 'grocery',
      category: 'Food',
      type: 'expense',
      datePreset: 'this-month',
      sortBy: 'amount',
      sortOrder: 'desc',
    },
    refDate
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '2');

  const sortedByAmount = filterAndSortTransactions(
    sampleTransactions,
    {
      search: '',
      category: 'All',
      type: 'all',
      datePreset: 'all',
      sortBy: 'amount',
      sortOrder: 'asc',
    },
    refDate
  );
  assert.equal(sortedByAmount[0].amount, 3500);
  assert.equal(sortedByAmount[sortedByAmount.length - 1].amount, 120000);
});

test('generateFinancialInsights and transactionsToCsv handle populated and empty states', () => {
  const insights = generateFinancialInsights(
    sampleTransactions,
    sampleBudgets,
    sampleGoals,
    'INR',
    refDate
  );
  assert.ok(insights.some((i) => i.id === 'top-category' && i.value.includes('Food')));

  const emptyInsights = generateFinancialInsights([], [], [], 'INR', refDate);
  assert.ok(emptyInsights.some((i) => i.id === 'top-category-empty'));

  const csv = transactionsToCsv(sampleTransactions.slice(0, 2), 'INR');
  assert.ok(csv.includes('Date,Title,Type,Category,Payment Method,Amount (INR),Description'));
  assert.ok(csv.includes('Monthly Salary,income,Salary,Bank Transfer,120000'));
  assert.ok(csv.includes('Grocery Store,expense,Food,UPI,-8500'));
});

test('getCategoryColor returns deterministic palette hex for custom categories and last-month preset filters accurately', () => {
  const color1 = getCategoryColor('Subscriptions');
  const color2 = getCategoryColor('Subscriptions');
  assert.equal(color1, color2);
  assert.match(color1, /^#[0-9A-F]{6}$/i);

  const lastMonthTxs = filterAndSortTransactions(
    sampleTransactions,
    {
      search: '',
      category: 'All',
      type: 'all',
      datePreset: 'last-month',
      sortBy: 'date',
      sortOrder: 'desc',
    },
    refDate
  );
  assert.equal(lastMonthTxs.length, 2);
  assert.ok(lastMonthTxs.every((tx) => tx.date.startsWith('2026-10')));
});

test('calculateOverallBudgetStatus computes normal, 80% warning, and 100% exceeded states with alerts', () => {
  // November expenses in sampleTransactions = 8500 + 3500 = 12000
  const normal = calculateOverallBudgetStatus(sampleTransactions, 20000, '2026-11');
  assert.equal(normal.spent, 12000);
  assert.equal(normal.remaining, 8000);
  assert.equal(normal.percentage, 60);
  assert.equal(normal.status, 'normal');

  const warning = calculateOverallBudgetStatus(sampleTransactions, 15000, '2026-11');
  assert.equal(warning.percentage, 80);
  assert.equal(warning.status, 'warning');

  const exceeded = calculateOverallBudgetStatus(sampleTransactions, 10000, '2026-11');
  assert.equal(exceeded.percentage, 120);
  assert.equal(exceeded.remaining, -2000);
  assert.equal(exceeded.status, 'exceeded');

  const alerts = generateBudgetAlerts([], 'INR', exceeded);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].id, 'budget-exceeded-overall-monthly');
  assert.equal(alerts[0].severity, 'exceeded');
});

test('Rent, Savings, Transport, and Health categories have dedicated palette colors', () => {
  assert.equal(getCategoryColor('Rent'), '#6366F1');
  assert.equal(getCategoryColor('Savings'), '#14B8A6');
  assert.equal(getCategoryColor('Transport'), '#22D3EE');
  assert.equal(getCategoryColor('Health'), '#10B981');
});
