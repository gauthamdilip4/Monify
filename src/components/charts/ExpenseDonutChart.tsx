import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { buildExpenseDistribution } from '../../utils/finance';
import { formatCompactCurrency, formatCurrency, getMonthKey } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';

interface ExpenseDonutChartProps {
  scope?: 'this-month' | 'all-time';
}

export function ExpenseDonutChart({ scope: initialScope = 'this-month' }: ExpenseDonutChartProps) {
  const { state, openAddTransactionModal } = useFinance();
  const [scope, setScope] = useState<'this-month' | 'all-time'>(initialScope);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const monthKey = scope === 'this-month' ? getMonthKey() : undefined;
  const slices = useMemo(
    () => buildExpenseDistribution(state.transactions, monthKey),
    [state.transactions, monthKey]
  );

  const totalExpense = useMemo(
    () => slices.reduce((sum, s) => sum + s.amount, 0),
    [slices]
  );

  const highlightedSlice = slices.find((s) => s.category === activeCategory);

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Expense Distribution
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Share by spending category
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Expense distribution timeframe"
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

      {slices.length === 0 ? (
        <EmptyState
          title="No expenses recorded"
          description="Log an expense to visualize category distribution."
          actionLabel="Add Expense"
          onAction={openAddTransactionModal}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center flex-1">
          <div className="sm:col-span-6 relative h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                  animationBegin={0}
                  animationDuration={280}
                >
                  {slices.map((slice) => {
                    const dimmed = activeCategory && activeCategory !== slice.category;
                    return (
                      <Cell
                        key={slice.category}
                        fill={slice.color}
                        fillOpacity={dimmed ? 0.3 : 1}
                        onMouseEnter={() => setActiveCategory(slice.category)}
                        onMouseLeave={() => setActiveCategory(null)}
                        className="cursor-pointer transition-opacity"
                      />
                    );
                  })}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as (typeof slices)[number];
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
              </PieChart>
            </ResponsiveContainer>

            {/* Center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[110px]">
                {highlightedSlice ? highlightedSlice.category : 'Total Spent'}
              </span>
              <span className="text-base font-bold font-mono-tabular text-slate-900 dark:text-slate-50 mt-0.5">
                {formatCompactCurrency(
                  highlightedSlice ? highlightedSlice.amount : totalExpense,
                  state.currency
                )}
              </span>
            </div>
          </div>

          <div className="sm:col-span-6 space-y-1 max-h-[260px] overflow-y-auto pr-1">
            {slices.map((slice) => {
              const isSelected = activeCategory === slice.category;
              return (
                <button
                  key={slice.category}
                  type="button"
                  onMouseEnter={() => setActiveCategory(slice.category)}
                  onMouseLeave={() => setActiveCategory(null)}
                  onClick={() =>
                    setActiveCategory((prev) => (prev === slice.category ? null : slice.category))
                  }
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-[#17243A]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#17243A]/60'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                      {slice.category}
                    </span>
                  </span>
                  <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                    {slice.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
