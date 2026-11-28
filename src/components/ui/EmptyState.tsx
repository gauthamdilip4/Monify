import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: 'transactions' | 'budgets' | 'goals' | 'analytics';
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  illustration = 'transactions',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C]">
      <div className="mb-5 text-[#7957FF]">
        {illustration === 'goals' ? (
          <svg width="112" height="84" viewBox="0 0 112 84" fill="none" aria-hidden="true">
            <rect x="16" y="16" width="80" height="54" rx="12" className="fill-slate-100 dark:fill-[#17243A] stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <circle cx="56" cy="43" r="16" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="4" />
            <path d="M56 27 A16 16 0 1 1 40 43" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" />
            <circle cx="56" cy="43" r="4" fill="#7957FF" />
          </svg>
        ) : illustration === 'budgets' ? (
          <svg width="112" height="84" viewBox="0 0 112 84" fill="none" aria-hidden="true">
            <rect x="14" y="14" width="84" height="56" rx="12" className="fill-slate-100 dark:fill-[#17243A] stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <rect x="26" y="30" width="60" height="7" rx="3.5" className="fill-slate-200 dark:fill-slate-700" />
            <rect x="26" y="30" width="38" height="7" rx="3.5" fill="#7957FF" />
            <rect x="26" y="47" width="60" height="7" rx="3.5" className="fill-slate-200 dark:fill-slate-700" />
            <rect x="26" y="47" width="48" height="7" rx="3.5" fill="#3985FF" />
          </svg>
        ) : (
          <svg width="112" height="84" viewBox="0 0 112 84" fill="none" aria-hidden="true">
            <rect x="14" y="12" width="84" height="60" rx="12" className="fill-slate-100 dark:fill-[#17243A] stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <path d="M26 54 L42 40 L56 46 L72 28 L86 34" stroke="#7957FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="72" cy="28" r="3.5" fill="#22D3EE" />
            <line x1="26" y1="62" x2="86" y2="62" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
