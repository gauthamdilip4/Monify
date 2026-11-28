import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import type { PaymentMethod, TransactionCategory, TransactionType } from '../../types/finance';
import { getTodayIsoDate } from '../../utils/formatters';
import { isValidCategoryName } from '../../utils/validation';

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Net Banking',
  'Cash',
];

interface FormErrors {
  title?: string;
  amount?: string;
  date?: string;
  category?: string;
}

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

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(getTodayIsoDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    if (!isTransactionModalOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setPaymentMethod(editingTransaction.paymentMethod);
      setDescription(editingTransaction.description);
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(getTodayIsoDate());
      setPaymentMethod('UPI');
      setDescription('');
    }
    setCreatingCategory(false);
    setNewCategoryName('');
    setErrors({});
  }, [isTransactionModalOpen, editingTransaction]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTransactionModalOpen) {
        closeTransactionModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTransactionModalOpen, closeTransactionModal]);

  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const selectableCategories = categories.includes(category)
    ? categories
    : [category, ...categories];

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const allowed = nextType === 'income' ? incomeCategories : expenseCategories;
    if (!allowed.includes(category)) {
      setCategory(allowed[0]);
    }
    setCreatingCategory(false);
    setNewCategoryName('');
    setErrors((p) => ({ ...p, category: undefined }));
  };

  const handleAddCategory = async () => {
    if (!isValidCategoryName(newCategoryName)) {
      setErrors((p) => ({
        ...p,
        category: 'Use 1-40 letters, numbers, spaces, or & / _ - characters.',
      }));
      return;
    }
    const created = await addCustomCategory(type, newCategoryName);
    if (created) {
      setCategory(created);
      setCreatingCategory(false);
      setNewCategoryName('');
      setErrors((p) => ({ ...p, category: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      nextErrors.title = 'Enter a transaction title.';
    } else if (trimmedTitle.length > 80) {
      nextErrors.title = 'Title must be 80 characters or fewer.';
    }

    if (!amount.trim() || Number.isNaN(numericAmount) || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0.';
    }

    if (!date) {
      nextErrors.date = 'Select a transaction date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      title: trimmedTitle,
      amount: Math.round(numericAmount * 100) / 100,
      type,
      category,
      date,
      paymentMethod,
      description: description.trim(),
    };

    if (editingTransaction) {
      void updateTransaction(editingTransaction.id, payload);
    } else {
      void addTransaction(payload);
    }
    closeTransactionModal();
  };

  return (
    <AnimatePresence>
      {isTransactionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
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

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              {/* Type segmented control */}
              <div>
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Transaction Type
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleTypeSwitch('expense')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      type === 'expense'
                        ? 'bg-[#F43F5E] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeSwitch('income')}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      type === 'income'
                        ? 'bg-[#22C55E] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label
                  htmlFor="tx-title-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Transaction Title
                </label>
                <input
                  id="tx-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                  }}
                  placeholder={type === 'income' ? 'e.g., Monthly Salary' : 'e.g., Whole Foods Market'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                />
                {errors.title && (
                  <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="tx-amount-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Amount ({state.currency})
                  </label>
                  <input
                    id="tx-amount-input"
                    type="number"
                    min="0.01"
                    step="any"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (errors.amount) setErrors((p) => ({ ...p, amount: undefined }));
                    }}
                    placeholder="0.00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  {errors.amount && (
                    <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                      {errors.amount}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="tx-date-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="tx-date-input"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  {errors.date && (
                    <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                      {errors.date}
                    </p>
                  )}
                </div>
              </div>

              {/* Category & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="tx-category-select"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      Category
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setCreatingCategory((v) => !v);
                        setErrors((p) => ({ ...p, category: undefined }));
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7957FF] hover:underline cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>{creatingCategory ? 'Cancel' : 'New Category'}</span>
                    </button>
                  </div>
                  <select
                    id="tx-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  >
                    {selectableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tx-payment-select"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Payment Method
                  </label>
                  <select
                    id="tx-payment-select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {creatingCategory && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A]/60 p-3 space-y-2">
                  <label
                    htmlFor="tx-new-category-input"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Create Custom {type === 'income' ? 'Income' : 'Expense'} Category
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="tx-new-category-input"
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => {
                        setNewCategoryName(e.target.value);
                        if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                      }}
                      placeholder="e.g., Fitness or Side Hustle"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddCategory()}
                      className="px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#7957FF] hover:opacity-95 cursor-pointer whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                  {errors.category && (
                    <p role="alert" className="text-xs text-[#F43F5E] font-medium">
                      {errors.category}
                    </p>
                  )}
                </div>
              )}

              {/* Description */}
              <div>
                <label
                  htmlFor="tx-desc-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Description (optional)
                </label>
                <textarea
                  id="tx-desc-input"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add notes, receipt reference, or context..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeTransactionModal}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {editingTransaction ? 'Save Changes' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
