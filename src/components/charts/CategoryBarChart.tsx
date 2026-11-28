import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { buildExpenseDistribution } from '../../utils/finance';
import { formatCompactCurrency, formatCurrency, getMonthKey } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';

export function CategoryBarChart() {
  const { state, openAddTransactionModal } = useFinance();
  const [scope, setScope] = useState<'this-month' | 'all-time'>('this-month');
  const monthKey = scope === 'this-month' ? getMonthKey() : undefined;

  const data = useMemo(
    () => buildExpenseDistribution(state.transactions, monthKey),
    [state.transactions, monthKey]
  );

  const isDark = state.theme === 'dark';

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Monthly Spending by Category
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Category-wise expenditure breakdown
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Category bar chart timeframe"
        >
          <button
            type="button"
            onClick={() => setScope('this-month')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              scope === 'this-month'
                ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            This Month
          </button>
          <button
            type="button"
            onClick={() => setScope('all-time')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              scope === 'all-time'
                ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          title="No category spending yet"
          description="Add expenses to compare expenditure across categories."
          actionLabel="Add Transaction"
          onAction={openAddTransactionModal}
        />
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)'}
              />
              <XAxis
                dataKey="category"
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }}
                interval={0}
                angle={data.length > 5 ? -18 : 0}
                textAnchor={data.length > 5 ? 'end' : 'middle'}
                height={data.length > 5 ? 48 : 30}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={64}
                tickFormatter={(val) => formatCompactCurrency(Number(val), state.currency)}
                tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(124,92,252,0.08)' : 'rgba(124,92,252,0.06)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as (typeof data)[number];
                  return (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] px-3 py-2 shadow-xl text-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.category}
                      </p>
                      <p className="font-mono-tabular text-slate-600 dark:text-slate-300 mt-0.5">
                        {formatCurrency(item.amount, state.currency)} · {item.percentage}%
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={44} animationBegin={0} animationDuration={280}>
                {data.map((entry) => (
                  <Cell key={entry.category} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
