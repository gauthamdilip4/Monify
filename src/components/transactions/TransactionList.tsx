import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ArrowDownUp, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CurrencyCode, Transaction } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { TransactionItem } from './TransactionItem';

interface TransactionListProps {
  transactions: Transaction[];
  totalCount: number;
  currency: CurrencyCode;
  sortBy: 'date' | 'amount';
  sortOrder: 'asc' | 'desc';
  onToggleSort: (field: 'date' | 'amount') => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onAdd: () => void;
  onView: (tx: Transaction) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => Promise<void> | void;
}

export function TransactionList({
  transactions,
  totalCount,
  currency,
  sortBy,
  sortOrder,
  onToggleSort,
  page,
  totalPages,
  onPageChange,
  onAdd,
  onView,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);

  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No matching transactions"
        description={
          totalCount === 0
            ? 'Your transaction ledger is empty. Add your first income or expense entry.'
            : 'Try adjusting your search query or filters.'
        }
        actionLabel="Add Transaction"
        onAction={onAdd}
      />
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-5">Transaction</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => onToggleSort('date')}
                    aria-label={`Sort by date (${sortBy === 'date' ? sortOrder : 'none'})`}
                    className={`inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ${
                      sortBy === 'date' ? 'text-[#7957FF] dark:text-[#22D3EE]' : ''
                    }`}
                  >
                    <span>Date</span>
                    <ArrowDownUp size={13} />
                  </button>
                </th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleSort('amount')}
                    aria-label={`Sort by amount (${sortBy === 'amount' ? sortOrder : 'none'})`}
                    className={`inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto ${
                      sortBy === 'amount' ? 'text-[#7957FF] dark:text-[#22D3EE]' : ''
                    }`}
                  >
                    <span>Amount</span>
                    <ArrowDownUp size={13} />
                  </button>
                </th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
              <AnimatePresence mode="popLayout" initial={false}>
                {transactions.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    currency={currency}
                    variant="table-row"
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={setPendingDeleteTx}
                  />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          <AnimatePresence mode="popLayout" initial={false}>
            {transactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                currency={currency}
                variant="card"
                onView={onView}
                onEdit={onEdit}
                onDelete={setPendingDeleteTx}
              />
            ))}
          </AnimatePresence>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(Math.max(1, page - 1))}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                aria-label="Next page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteTx)}
        title="Delete transaction?"
        description={
          pendingDeleteTx
            ? `This will permanently remove "${pendingDeleteTx.title}" (${formatCurrency(
                pendingDeleteTx.amount,
                currency
              )}) from your ledger.`
            : ''
        }
        confirmLabel="Delete Transaction"
        onCancel={() => setPendingDeleteTx(null)}
        onConfirm={async () => {
          if (pendingDeleteTx) {
            await onDelete(pendingDeleteTx);
          }
          setPendingDeleteTx(null);
        }}
      />
    </>
  );
}
