import { motion } from 'motion/react';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { CurrencyCode } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

interface BudgetProgressProps {
  label: string;
  spent: number;
  limit: number;
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
  currency: CurrencyCode;
  showStatusDetails?: boolean;
  heightClass?: string;
}

export function BudgetProgress({
  label,
  spent,
  limit,
  percentage,
  status,
  currency,
  showStatusDetails = true,
  heightClass = 'h-2.5',
}: BudgetProgressProps) {
  const barWidth = Math.min(100, Math.max(0, percentage));
  const barColor =
    status === 'exceeded'
      ? '#F43F5E'
      : status === 'warning'
      ? '#F59E0B'
      : '#22C55E';

  const remaining = limit - spent;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-xs font-mono-tabular">
        <span className="font-semibold text-slate-800 dark:text-slate-200 font-sans truncate">
          {label}
        </span>
        <span className="text-slate-600 dark:text-slate-300 shrink-0">
          {formatCurrency(spent, currency)} / {formatCurrency(limit, currency)}{' '}
          <span
            className={`font-semibold ${
              status === 'exceeded'
                ? 'text-[#F43F5E]'
                : status === 'warning'
                ? 'text-amber-500'
                : 'text-[#22C55E]'
            }`}
          >
            ({percentage}%)
          </span>
        </span>
      </div>

      <div
        className={`${heightClass} w-full rounded-full bg-slate-100 dark:bg-[#080D1A] overflow-hidden`}
        role="progressbar"
        aria-valuenow={Math.min(100, Math.round(percentage))}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} budget progress`}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${barWidth}%`, backgroundColor: barColor }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="h-full rounded-full"
        />
      </div>

      {showStatusDetails && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {status === 'exceeded' ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#F43F5E]">
              <AlertOctagon size={14} />
              <span>Over budget (100%+)</span>
            </span>
          ) : status === 'warning' ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <AlertTriangle size={14} />
              <span>Approaching limit (80%+)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#22C55E]">
              <CheckCircle2 size={14} />
              <span>On track</span>
            </span>
          )}

          <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
            {remaining >= 0
              ? `${formatCurrency(remaining, currency)} left`
              : `${formatCurrency(Math.abs(remaining), currency)} over`}
          </span>
        </div>
      )}
    </div>
  );
}
