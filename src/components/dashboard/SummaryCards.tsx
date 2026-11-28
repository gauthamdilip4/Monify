import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import type { CurrencyCode } from '../../types/finance';
import type { SummaryMetrics } from '../../utils/finance';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';
import { AnimatedNumber } from '../ui/AnimatedNumber';

interface SparkCardProps {
  title: string;
  amount: number;
  changePct: number;
  comparisonText: string;
  sparkData: number[];
  accentColor: string;
  icon: React.ReactNode;
  currency: CurrencyCode;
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
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { duration: 0.16 } }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.28, delay: index * 0.06 }}
      className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-slate-950/50 transition-all"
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
                animationDuration={300}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.article>
  );
}

interface SummaryCardsProps {
  summary: SummaryMetrics;
  currency: CurrencyCode;
  isScopedRange?: boolean;
}

export function SummaryCards({ summary, currency, isScopedRange = false }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <SummaryMetricCard
        index={0}
        title={isScopedRange ? 'Period Net Balance' : 'Total Balance'}
        amount={summary.totalBalance}
        changePct={summary.balanceChangePct}
        comparisonText={
          !isScopedRange && summary.openingBalance !== 0
            ? `Includes ${formatCompactCurrency(summary.openingBalance, currency)} opening`
            : `vs ${formatCompactCurrency(
                summary.previousMonthIncome - summary.previousMonthExpenses,
                currency
              )} net last mo`
        }
        sparkData={summary.sparklines.balance}
        accentColor="#7957FF"
        icon={<Wallet size={20} />}
        currency={currency}
      />
      <SummaryMetricCard
        index={1}
        title="Total Income"
        amount={summary.totalIncome}
        changePct={summary.incomeChangePct}
        comparisonText={`vs ${formatCompactCurrency(summary.previousMonthIncome, currency)} last mo`}
        sparkData={summary.sparklines.income}
        accentColor="#22C55E"
        icon={<TrendingUp size={20} />}
        currency={currency}
      />
      <SummaryMetricCard
        index={2}
        title="Total Expenses"
        amount={summary.totalExpenses}
        changePct={summary.expenseChangePct}
        comparisonText={`vs ${formatCompactCurrency(summary.previousMonthExpenses, currency)} last mo`}
        sparkData={summary.sparklines.expenses}
        accentColor="#F43F5E"
        icon={<TrendingDown size={20} />}
        currency={currency}
        invertTrendMeaning
      />
      <SummaryMetricCard
        index={3}
        title="Total Savings"
        amount={summary.totalSavings}
        changePct={summary.savingsChangePct}
        comparisonText={`${summary.savingsRatePct}% savings rate`}
        sparkData={summary.sparklines.savings}
        accentColor="#22D3EE"
        icon={<PiggyBank size={20} />}
        currency={currency}
      />
    </div>
  );
}
