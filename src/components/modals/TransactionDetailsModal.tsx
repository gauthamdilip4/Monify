import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, CreditCard, FileText, Pencil, Tag, Trash2, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDisplayDate } from '../../utils/formatters';
import { CategoryIcon } from '../ui/CategoryIcon';
import { ConfirmDialog } from './ConfirmDialog';

export function TransactionDetailsModal() {
  const {
    viewingTransaction,
    closeTransactionDetails,
    openEditTransactionModal,
    deleteTransaction,
    state,
  } = useFinance();

  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && viewingTransaction && !confirmOpen) {
        closeTransactionDetails();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingTransaction, confirmOpen, closeTransactionDetails]);

  useEffect(() => {
    if (!viewingTransaction) {
      setConfirmOpen(false);
    }
  }, [viewingTransaction]);

  return (
    <>
      <AnimatePresence>
        {viewingTransaction && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tx-details-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeTransactionDetails}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2
                  id="tx-details-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-50"
                >
                  Transaction Details
                </h2>
                <button
                  type="button"
                  onClick={closeTransactionDetails}
                  aria-label="Close transaction details"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CategoryIcon category={viewingTransaction.category} size={20} className="w-11 h-11" />
                    <div className="min-w-0">
                      <p className="text-base font-bold text-slate-900 dark:text-slate-50 break-words">
                        {viewingTransaction.title}
                      </p>
                      <span
                        className={`inline-block mt-1 text-xs font-semibold capitalize px-2 py-0.5 rounded-md ${
                          viewingTransaction.type === 'income'
                            ? 'bg-[#22C55E]/15 text-[#22C55E]'
                            : 'bg-[#F43F5E]/15 text-[#F43F5E]'
                        }`}
                      >
                        {viewingTransaction.type}
                      </span>
                    </div>
                  </div>
                  <p
                    className={`text-xl font-bold font-mono-tabular shrink-0 ${
                      viewingTransaction.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
                    }`}
                  >
                    {viewingTransaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(viewingTransaction.amount, state.currency)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A]/70 divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Tag size={14} />
                      <span>Category</span>
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {viewingTransaction.category}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Calendar size={14} />
                      <span>Transaction Date</span>
                    </span>
                    <span className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">
                      {formatDisplayDate(viewingTransaction.date)}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <CreditCard size={14} />
                      <span>Payment Method</span>
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {viewingTransaction.paymentMethod}
                    </span>
                  </div>
                  <div className="px-4 py-3 space-y-1.5">
                    <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <FileText size={14} />
                      <span>Notes &amp; Description</span>
                    </span>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {viewingTransaction.description || 'No additional notes recorded.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#F43F5E]/40 text-xs font-semibold text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeTransactionDetails}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTransactionModal(viewingTransaction)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete transaction?"
        description={
          viewingTransaction
            ? `This will permanently remove "${viewingTransaction.title}" (${formatCurrency(
                viewingTransaction.amount,
                state.currency
              )}) from your ledger.`
            : ''
        }
        confirmLabel="Delete Transaction"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (viewingTransaction) {
            await deleteTransaction(viewingTransaction.id);
          }
          setConfirmOpen(false);
        }}
      />
    </>
  );
}
