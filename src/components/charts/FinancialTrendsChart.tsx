import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { buildIncomeExpenseSeries } from '../../utils/finance';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';

export function FinancialTrendsChart() {
  const { state, openAddTransactionModal } = useFinance();
  const [monthsRange, setMonthsRange] = useState<3 | 6 | 12>(6);

  const data = useMemo(
    () => buildIncomeExpenseSeries(state.transactions, monthsRange),
    [state.transactions, monthsRange]
  );

  const hasData = data.some((d) => d.income > 0 || d.expenses > 0);
  const isDark = state.theme === 'dark';

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Financial Trends &amp; Savings Growth
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {monthsRange}-month trajectory across income, expenses, and net savings
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Trends chart date range"
        >
          {([3, 6, 12] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setMonthsRange(range)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                monthsRange === range
                  ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {range}M
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <EmptyState
          title="Not enough trend history"
          description="Record transactions to plot income, expense, and savings trajectories."
          actionLabel="Add Transaction"
          onAction={openAddTransactionModal}
        />
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)'}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={64}
                tickFormatter={(val) => formatCompactCurrency(Number(val), state.currency)}
                tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0].payload as (typeof data)[number];
                  return (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] px-3.5 py-2.5 shadow-xl text-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                        {formatMonthLabel(point.monthKey)}
                      </p>
                      <div className="space-y-1 font-mono-tabular">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#22C55E]">Income</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(point.income, state.currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#F43F5E]">Expenses</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(point.expenses, state.currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#22D3EE]">Monthly Savings</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(point.savings, state.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#22C55E"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
                animationBegin={0}
                animationDuration={280}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#F43F5E"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
                animationBegin={0}
                animationDuration={280}
              />
              <Line
                type="monotone"
                dataKey="savings"
                name="Savings Growth"
                stroke="#22D3EE"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
                animationBegin={0}
                animationDuration={280}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
