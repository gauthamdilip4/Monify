import { useMemo, useState } from 'react';
import {
  CartesianGrid,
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

export function MonthlySavingsLineChart() {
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
            Monthly Savings Growth
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Net monthly and cumulative cash savings over the last {monthsRange} months
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Savings chart date range"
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
          title="No savings history yet"
          description="Add income and expense entries to track monthly savings momentum."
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
                          <span className="text-[#22D3EE]">Monthly Net Saved</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(point.savings, state.currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#7957FF]">Cumulative Net</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(point.cumulativeSavings, state.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="savings"
                name="Monthly Net Saved"
                stroke="#22D3EE"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
                animationBegin={0}
                animationDuration={280}
              />
              <Line
                type="monotone"
                dataKey="cumulativeSavings"
                name="Cumulative Net"
                stroke="#7957FF"
                strokeWidth={2.5}
                strokeDasharray="4 4"
                dot={{ r: 3 }}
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
