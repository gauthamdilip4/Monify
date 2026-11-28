import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { useFinance } from '../context/FinanceContext';
import type { DateFilterPreset } from '../types/finance';
import {
  calculateSummaryMetrics,
  filterAndSortTransactions,
  generateFinancialInsights,
} from '../utils/finance';
import { formatCompactCurrency, formatCurrency, formatDisplayDate } from '../utils/formatters';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { IncomeExpenseAreaChart } from '../components/charts/IncomeExpenseAreaChart';
import { ExpenseDonutChart } from '../components/charts/ExpenseDonutChart';
import { EmptyState } from '../components/ui/EmptyState';

interface SparkCardProps {
  title: string;
  amount: number;
  changePct: number;
  comparisonText: string;
  sparkData: number[];
  accentColor: string;
  icon: React.ReactNode;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP';
  invertTrendMeaning?: boolean;
  index: number;
}

function SummaryMetricCard({
  title,
  amount,
  changePct,
  comparisonText,
  sparkData,
  accentColor,
  icon,
  currency,
  invertTrendMeaning = false,
  index,
}: SparkCardProps) {
  const isPositive = changePct >= 0;
  const isFavorable = invertTrendMeaning ? !isPositive : isPositive;
  const chartRows = useMemo(
    () => sparkData.map((val, idx) => ({ idx, val })),
    [sparkData]
  );
  const gradId = `spark-${title.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1.5 tracking-tight truncate">
            <AnimatedNumber
              value={amount}
              formatter={(val) => formatCurrency(val, currency)}
            />
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${accentColor}1A`, color: accentColor }}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`inline-flex items-center gap-1 text-xs font-semibold font-mono-tabular ${
              isFavorable ? 'text-[#22C55E]' : 'text-[#F43F5E]'
            }`}
          >
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span>{Math.abs(changePct)}%</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {comparisonText}
          </p>
        </div>

        <div className="w-24 h-10 shrink-0" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartRows} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="val"
                stroke={accentColor}
                strokeWidth={2}
                fill={`url(#${gradId})`}
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={280}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.article>
  );
}

export function OverviewPage() {
  const {
    state,
    summary,
    budgetStatuses,
    insights,
    setActivePage,
    openAddTransactionModal,
    openTransactionDetails,
    resetDemoData,
  } = useFinance();

  const [dateRange, setDateRange] = useState<Exclude<DateFilterPreset, 'custom'>>('all');

  const scopedTransactions = useMemo(() => {
    if (dateRange === 'all') return state.transactions;
    return filterAndSortTransactions(state.transactions, {
      search: '',
      category: 'All',
      type: 'all',
      datePreset: dateRange,
      sortBy: 'date',
      sortOrder: 'desc',
    });
  }, [state.transactions, dateRange]);

  const activeSummary = useMemo(() => {
    if (dateRange === 'all') return summary;
    return calculateSummaryMetrics(scopedTransactions, state.savingsGoals, new Date(), 0);
  }, [dateRange, summary, scopedTransactions, state.savingsGoals]);

  const activeInsights = useMemo(() => {
    if (dateRange === 'all') return insights;
    return generateFinancialInsights(
      scopedTransactions,
      state.budgets,
      state.savingsGoals,
      state.currency
    );
  }, [dateRange, insights, scopedTransactions, state.budgets, state.savingsGoals, state.currency]);

  const recentTransactions = useMemo(
    () =>
      [...scopedTransactions]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [scopedTransactions]
  );

  const isBrandNewAccount =
    state.transactions.length === 0 &&
    state.budgets.length === 0 &&
    state.savingsGoals.length === 0;

  return (
    <div className="space-y-6">
      {/* Page Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Financial Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time snapshot of balances, cash flow, budgets, and savings goals
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111A2C] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Overview timeframe"
          >
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: 'this-month', label: 'This Month' },
                { id: 'last-month', label: 'Last Month' },
                { id: 'last-3-months', label: '3 Months' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDateRange(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dateRange === opt.id
                    ? 'bg-[#7957FF] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isBrandNewAccount && (
            <button
              type="button"
              onClick={() => void resetDemoData()}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#17243A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles size={15} className="text-[#22D3EE]" />
              <span>Load Sample Portfolio</span>
            </button>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={openAddTransactionModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={16} />
            <span>Add Transaction</span>
          </motion.button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryMetricCard
          index={0}
          title={dateRange === 'all' ? 'Total Balance' : 'Period Net Balance'}
          amount={activeSummary.totalBalance}
          changePct={activeSummary.balanceChangePct}
          comparisonText={
            dateRange === 'all' && activeSummary.openingBalance !== 0
              ? `Includes ${formatCompactCurrency(activeSummary.openingBalance, state.currency)} opening`
              : `vs ${formatCompactCurrency(
                  activeSummary.previousMonthIncome - activeSummary.previousMonthExpenses,
                  state.currency
                )} net last mo`
          }
          sparkData={activeSummary.sparklines.balance}
          accentColor="#7957FF"
          icon={<Wallet size={20} />}
          currency={state.currency}
        />
        <SummaryMetricCard
          index={1}
          title="Total Income"
          amount={activeSummary.totalIncome}
          changePct={activeSummary.incomeChangePct}
          comparisonText={`vs ${formatCompactCurrency(activeSummary.previousMonthIncome, state.currency)} last mo`}
          sparkData={activeSummary.sparklines.income}
          accentColor="#22C55E"
          icon={<TrendingUp size={20} />}
          currency={state.currency}
        />
        <SummaryMetricCard
          index={2}
          title="Total Expenses"
          amount={activeSummary.totalExpenses}
          changePct={activeSummary.expenseChangePct}
          comparisonText={`vs ${formatCompactCurrency(activeSummary.previousMonthExpenses, state.currency)} last mo`}
          sparkData={activeSummary.sparklines.expenses}
          accentColor="#F43F5E"
          icon={<TrendingDown size={20} />}
          currency={state.currency}
          invertTrendMeaning
        />
        <SummaryMetricCard
          index={3}
          title="Total Savings"
          amount={activeSummary.totalSavings}
          changePct={activeSummary.savingsChangePct}
          comparisonText={`${activeSummary.savingsRatePct}% savings rate`}
          sparkData={activeSummary.sparklines.savings}
          accentColor="#22D3EE"
          icon={<PiggyBank size={20} />}
          currency={state.currency}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <IncomeExpenseAreaChart />
        </div>
        <div className="xl:col-span-5">
          <ExpenseDonutChart />
        </div>
      </div>

      {/* Recent Transactions & Financial Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Latest recorded income and expenses
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('transactions')}
              className="text-xs font-semibold text-[#7957FF] hover:text-[#3985FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              View All
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <EmptyState
              title="No transactions recorded"
              description="Add your first income or expense to populate your financial ledger."
              actionLabel="Add Transaction"
              onAction={openAddTransactionModal}
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openTransactionDetails(tx)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-[#17243A]/50 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={tx.category} className="w-9 h-9" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {tx.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tx.category} · {formatDisplayDate(tx.date)} · {tx.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold font-mono-tabular shrink-0 ${
                      tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, state.currency)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Financial Insights
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Calculated from your live ledger
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('analytics')}
              className="text-xs font-semibold text-[#7957FF] hover:text-[#3985FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              Deep Analytics
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {activeInsights.slice(0, 4).map((item) => (
              <div key={item.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.title}
                  </p>
                  <p
                    className={`text-sm font-bold font-mono-tabular shrink-0 ${
                      item.tone === 'positive'
                        ? 'text-[#22C55E]'
                        : item.tone === 'negative'
                        ? 'text-[#F43F5E]'
                        : item.tone === 'warning'
                        ? 'text-amber-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.value}
                  </p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Budget Progress & Savings Goals Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Budget Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Current month spending vs limits
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('budgets')}
              className="text-xs font-semibold text-[#7957FF] hover:text-[#3985FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              Manage Budgets
            </button>
          </div>

          {budgetStatuses.length === 0 ? (
            <EmptyState
              illustration="budgets"
              title="No budgets configured"
              description="Set category budgets to monitor monthly spending limits."
              actionLabel="Set Budgets"
              onAction={() => setActivePage('budgets')}
            />
          ) : (
            <div className="space-y-3.5">
              {budgetStatuses.slice(0, 4).map((item) => {
                const barColor =
                  item.status === 'exceeded'
                    ? '#F43F5E'
                    : item.status === 'warning'
                    ? '#F59E0B'
                    : '#7957FF';
                return (
                  <div key={item.budget.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.budget.category}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                        {formatCurrency(item.spent, state.currency)} /{' '}
                        {formatCurrency(item.budget.limit, state.currency)} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#080D1A] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, item.percentage)}%` }}
                        transition={{ duration: 0.4 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Savings Goals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Progress toward your targets
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('goals')}
              className="text-xs font-semibold text-[#7957FF] hover:text-[#3985FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              View Goals
            </button>
          </div>

          {state.savingsGoals.length === 0 ? (
            <EmptyState
              illustration="goals"
              title="No savings goals yet"
              description="Create a target for an emergency fund, laptop, or upcoming trip."
              actionLabel="Create Goal"
              onAction={() => setActivePage('goals')}
            />
          ) : (
            <div className="space-y-3.5">
              {state.savingsGoals.slice(0, 4).map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                    : 0;
                return (
                  <div key={goal.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {goal.name}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                        {formatCurrency(goal.savedAmount, state.currency)} /{' '}
                        {formatCurrency(goal.targetAmount, state.currency)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#080D1A] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#7957FF] to-[#22D3EE]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
