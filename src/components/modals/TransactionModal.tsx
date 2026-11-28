import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { TransactionForm } from '../transactions/TransactionForm';

export function TransactionModal() {
  const {
    isTransactionModalOpen,
    closeTransactionModal,
    editingTransaction,
    addTransaction,
    updateTransaction,
    addCustomCategory,
    expenseCategories,
    incomeCategories,
    state,
  } = useFinance();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTransactionModalOpen) {
        closeTransactionModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTransactionModalOpen, closeTransactionModal]);

  return (
    <AnimatePresence>
      {isTransactionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeTransactionModal}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="tx-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
              </h2>
              <button
                type="button"
                onClick={closeTransactionModal}
                aria-label="Close transaction modal"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <TransactionForm
              editingTransaction={editingTransaction}
              currency={state.currency}
              expenseCategories={expenseCategories}
              incomeCategories={incomeCategories}
              onAddCustomCategory={addCustomCategory}
              onSubmitTransaction={async (payload) => {
                if (editingTransaction) {
                  await updateTransaction(editingTransaction.id, payload);
                } else {
                  await addTransaction(payload);
                }
              }}
              onCancel={closeTransactionModal}
              onSuccessComplete={closeTransactionModal}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
