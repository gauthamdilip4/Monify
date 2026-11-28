import { motion } from 'motion/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { CurrencyCode, Transaction } from '../../types/finance';
import { formatCurrency, formatDisplayDate } from '../../utils/formatters';
import { CategoryIcon } from '../ui/CategoryIcon';

interface TransactionItemProps {
  transaction: Transaction;
  currency: CurrencyCode;
  variant: 'table-row' | 'card';
  onView: (tx: Transaction) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionItem({
  transaction: tx,
  currency,
  variant,
  onView,
  onEdit,
  onDelete,
}: TransactionItemProps) {
  if (variant === 'table-row') {
    return (
      <motion.tr
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.2 }}
        className="hover:bg-slate-50/80 dark:hover:bg-[#17243A]/60 transition-colors"
      >
        <td className="py-3.5 px-5">
          <button
            type="button"
            onClick={() => onView(tx)}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <CategoryIcon category={tx.category} className="w-9 h-9" />
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#7957FF] transition-colors">
                {tx.title}
              </p>
              {tx.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                  {tx.description}
                </p>
              )}
            </div>
          </button>
        </td>
        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
          {tx.category}
        </td>
        <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {formatDisplayDate(tx.date)}
        </td>
        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
          {tx.paymentMethod}
        </td>
        <td className="py-3.5 px-4">
          <span
            className={`text-xs font-semibold capitalize ${
              tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
            }`}
          >
            {tx.type}
          </span>
        </td>
        <td
          className={`py-3.5 px-4 text-right font-mono-tabular font-semibold whitespace-nowrap ${
            tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
          }`}
        >
          {tx.type === 'income' ? '+' : '-'}
          {formatCurrency(tx.amount, currency)}
        </td>
        <td className="py-3.5 px-5 text-right whitespace-nowrap">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onView(tx)}
              aria-label={`View details for '${tx.title}'`}
              className="p-2 rounded-lg text-slate-400 hover:text-[#22D3EE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Eye size={15} />
            </button>
            <button
              type="button"
              onClick={() => onEdit(tx)}
              aria-label={`Edit '${tx.title}'`}
              className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(tx)}
              aria-label={`Delete '${tx.title}'`}
              className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </td>
      </motion.tr>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.2 }}
      className="p-4 space-y-2.5"
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onView(tx)}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
        >
          <CategoryIcon category={tx.category} className="w-9 h-9" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {tx.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tx.category} · {formatDisplayDate(tx.date)}
            </p>
          </div>
        </button>
        <span
          className={`text-sm font-bold font-mono-tabular shrink-0 ${
            tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
          }`}
        >
          {tx.type === 'income' ? '+' : '-'}
          {formatCurrency(tx.amount, currency)}
        </span>
      </div>

      {tx.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 pl-12">
          {tx.description}
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {tx.paymentMethod} · <span className="capitalize">{tx.type}</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onView(tx)}
            aria-label={`View details for '${tx.title}'`}
            className="p-2 rounded-lg text-slate-400 hover:text-[#22D3EE] cursor-pointer"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(tx)}
            aria-label={`Edit '${tx.title}'`}
            className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF] cursor-pointer"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(tx)}
            aria-label={`Delete '${tx.title}'`}
            className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E] cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
