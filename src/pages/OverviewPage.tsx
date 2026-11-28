import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useFinance } from '../context/FinanceContext';
import type { DateFilterPreset } from '../types/finance';
import {
  calculateSummaryMetrics,
  filterAndSortTransactions,
  generateFinancialInsights,
} from '../utils/finance';
import { formatCurrency, formatDisplayDate, formatMonthLabel, getMonthKey } from '../utils/formatters';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { IncomeExpenseAreaChart } from '../components/charts/IncomeExpenseAreaChart';
import { ExpenseDonutChart } from '../components/charts/ExpenseDonutChart';
import { EmptyState } from '../components/ui/EmptyState';
import { HeroBanner } from '../components/dashboard/HeroBanner';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { BudgetProgress } from '../components/budgets/BudgetProgress';

export function OverviewPage() {
  const {
    state,
    summary,
    overallBudgetStatus,
    budgetStatuses,
    insights,
    setActivePage,
    openAddTransactionModal,
    openTransactionDetails,
    exportTransactionsCsv,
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
      <HeroBanner
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        showSampleCta={isBrandNewAccount}
        onLoadSample={() => void resetDemoData()}
        onAddTransaction={openAddTransactionModal}
        onExportCsv={() => exportTransactionsCsv(scopedTransactions)}
        hasTransactions={scopedTransactions.length > 0}
      />

      <SummaryCards
        summary={activeSummary}
        currency={state.currency}
        isScopedRange={dateRange !== 'all'}
      />

      {overallBudgetStatus.limit > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Overall Monthly Budget — {formatMonthLabel(getMonthKey())}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Combined monthly expenditure cap across all categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('budgets')}
              className="text-xs font-semibold text-[#7957FF] hover:text-[#3985FF] cursor-pointer"
            >
              Adjust Budget
            </button>
          </div>
          <BudgetProgress
            label="Total Monthly Spending"
            spent={overallBudgetStatus.spent}
            limit={overallBudgetStatus.limit}
            percentage={overallBudgetStatus.percentage}
            status={overallBudgetStatus.status}
            currency={state.currency}
          />
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <IncomeExpenseAreaChart />
        </div>
        <div className="xl:col-span-5">
          <ExpenseDonutChart />
        </div>
      </div>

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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Category Budgets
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
            <div className="space-y-4">
              {budgetStatuses.slice(0, 4).map((item) => (
                <BudgetProgress
                  key={item.budget.id}
                  label={item.budget.category}
                  spent={item.spent}
                  limit={item.budget.limit}
                  percentage={item.percentage}
                  status={item.status}
                  currency={state.currency}
                  showStatusDetails={false}
                  heightClass="h-2"
                />
              ))}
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
