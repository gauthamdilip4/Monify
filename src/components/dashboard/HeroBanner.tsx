import { motion } from 'motion/react';
import { Download, Plus, Sparkles } from 'lucide-react';
import type { DateFilterPreset } from '../../types/finance';

interface HeroBannerProps {
  dateRange: Exclude<DateFilterPreset, 'custom'>;
  onDateRangeChange: (preset: Exclude<DateFilterPreset, 'custom'>) => void;
  showSampleCta: boolean;
  onLoadSample: () => void;
  onAddTransaction: () => void;
  onExportCsv: () => void;
  hasTransactions: boolean;
}

export function HeroBanner({
  dateRange,
  onDateRangeChange,
  showSampleCta,
  onLoadSample,
  onAddTransaction,
  onExportCsv,
  hasTransactions,
}: HeroBannerProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="MONIFY overview banner"
      className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6"
    >
      {/* Subtle animated gradient & floating ambient geometric accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-gradient-to-br from-[#7957FF]/18 via-[#3985FF]/14 to-[#22D3EE]/10 blur-3xl animate-ambient-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-gradient-to-tr from-[#22D3EE]/12 via-[#7957FF]/10 to-transparent blur-3xl animate-float-gentle"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none hidden md:block absolute right-6 top-1/2 -translate-y-1/2 w-24 h-24 text-[#7957FF]/10 dark:text-[#22D3EE]/10 animate-float-gentle"
        fill="none"
      >
        <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="60" cy="60" r="30" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="heroMonifyGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7957FF" />
                  <stop offset="0.55" stopColor="#3985FF" />
                  <stop offset="1" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <rect width="28" height="28" rx="8" fill="url(#heroMonifyGrad)" />
              <path
                d="M7.5 19V9L14 15L20.5 9V19"
                stroke="white"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
              MONIFY Financial Command
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Smart personal finance &amp; budget control — track cash flow, enforce spending limits, and hit savings targets effortlessly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#080D1A]/80 border border-slate-200 dark:border-slate-800"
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
                onClick={() => onDateRangeChange(opt.id)}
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

          {showSampleCta && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles size={15} className="text-[#22D3EE]" />
              <span>Load Sample Portfolio</span>
            </motion.button>
          )}

          {hasTransactions && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onExportCsv}
              aria-label="Export transactions CSV"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={onAddTransaction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={16} />
            <span>Add Transaction</span>
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
