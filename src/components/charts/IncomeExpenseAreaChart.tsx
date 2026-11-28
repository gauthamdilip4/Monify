import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { buildIncomeExpenseSeries } from '../../utils/finance';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '../../utils/formatters';
import { EmptyState } from '../ui/EmptyState';

export function IncomeExpenseAreaChart() {
  const { state, openAddTransactionModal } = useFinance();
  const [monthsRange, setMonthsRange] = useState<3 | 6 | 12>(6);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  const data = useMemo(
    () => buildIncomeExpenseSeries(state.transactions, monthsRange),
    [state.transactions, monthsRange]
  );

  const hasAnyValues = data.some((d) => d.income > 0 || d.expenses > 0);
  const isDark = state.theme === 'dark';

  const tooltipContent = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: readonly { payload?: (typeof data)[number] }[];
  }) => {
    const point = payload?.[0]?.payload;
    if (!active || !point) return null;
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] px-3.5 py-2.5 shadow-xl text-xs">
        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
          {formatMonthLabel(point.monthKey)}
        </p>
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#22C55E] font-medium">Income</span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold">
              {formatCurrency(point.income, state.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#F43F5E] font-medium">Expenses</span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold">
              {formatCurrency(point.expenses, state.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5 pt-1 border-t border-slate-200 dark:border-slate-700">
            <span className="text-[#22D3EE] font-medium">Net Saved</span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold">
              {formatCurrency(point.income - point.expenses, state.currency, { showSign: true })}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Income vs Expenses
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monthly cash flow comparison
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Chart visualization mode"
          >
            {(['area', 'bar'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setChartType(mode)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  chartType === mode
                    ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Chart date range"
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
      </div>

      {!hasAnyValues ? (
        <EmptyState
          title="No cash flow data in this range"
          description="Add income or expense entries to render your monthly cash flow comparison."
          actionLabel="Add Transaction"
          onAction={openAddTransactionModal}
        />
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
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
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tickFormatter={(val) => formatCompactCurrency(Number(val), state.currency)}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }}
                />
                <Tooltip content={tooltipContent} />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#22C55E"
                  strokeWidth={2.25}
                  fillOpacity={1}
                  fill="url(#incomeGrad)"
                  animationBegin={0}
                  animationDuration={320}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#F43F5E"
                  strokeWidth={2.25}
                  fillOpacity={1}
                  fill="url(#expenseGrad)"
                  animationBegin={0}
                  animationDuration={320}
                />
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={6}>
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
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tickFormatter={(val) => formatCompactCurrency(Number(val), state.currency)}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }}
                />
                <Tooltip content={tooltipContent} cursor={{ fill: 'rgba(121, 87, 255, 0.06)' }} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#22C55E"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                  animationBegin={0}
                  animationDuration={320}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#F43F5E"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                  animationBegin={0}
                  animationDuration={320}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
