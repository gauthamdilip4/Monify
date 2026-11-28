import { RotateCcw, Search } from 'lucide-react';
import type { DateFilterPreset, TransactionType } from '../../types/finance';

interface TransactionFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  categoryFilter: string;
  onCategoryChange: (val: string) => void;
  categories: string[];
  typeFilter: 'all' | TransactionType;
  onTypeChange: (val: 'all' | TransactionType) => void;
  datePreset: DateFilterPreset;
  onDatePresetChange: (val: DateFilterPreset) => void;
  startDate: string;
  onStartDateChange: (val: string) => void;
  endDate: string;
  onEndDateChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function TransactionFilters({
  search,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  categories,
  typeFilter,
  onTypeChange,
  datePreset,
  onDatePresetChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  hasActiveFilters,
  onResetFilters,
}: TransactionFiltersProps) {
  return (
    <section
      aria-label="Transaction filters"
      className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-4 space-y-3"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            aria-label="Search transactions"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search description, title, method..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by date range"
            value={datePreset}
            onChange={(e) => onDatePresetChange(e.target.value as DateFilterPreset)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
          >
            <option value="all">All Dates</option>
            <option value="this-month">This Month</option>
            <option value="last-month">Last Month</option>
            <option value="last-3-months">Last 3 Months</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div
          className="md:col-span-2 grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
          role="group"
          aria-label="Filter by transaction type"
        >
          {(['all', 'income', 'expense'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTypeChange(t)}
              className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {(datePreset === 'custom' || hasActiveFilters) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {datePreset === 'custom' ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="filter-start-date" className="text-xs text-slate-500 dark:text-slate-400">
                  From
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-xs font-mono-tabular"
                />
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="filter-end-date" className="text-xs text-slate-500 dark:text-slate-400">
                  To
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => onEndDateChange(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-xs font-mono-tabular"
                />
              </div>
            </div>
          ) : (
            <span />
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7957FF] hover:underline cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
