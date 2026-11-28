import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import type {
  CurrencyCode,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../../types/finance';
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
  description?: string;
  category?: string;
}

interface TransactionFormProps {
  editingTransaction: Transaction | null;
  currency: CurrencyCode;
  expenseCategories: string[];
  incomeCategories: string[];
  onAddCustomCategory: (type: TransactionType, name: string) => Promise<string | null>;
  onSubmitTransaction: (payload: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  onCancel: () => void;
  onSuccessComplete: () => void;
}

export function TransactionForm({
  editingTransaction,
  currency,
  expenseCategories,
  incomeCategories,
  onAddCustomCategory,
  onSubmitTransaction,
  onCancel,
  onSuccessComplete,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(getTodayIsoDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [touched, setTouched] = useState<{ title?: boolean; amount?: boolean; date?: boolean }>({});
  const [catError, setCatError] = useState<string | undefined>();
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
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
    setTouched({});
    setCatError(undefined);
    setCreatingCategory(false);
    setNewCategoryName('');
    setSubmittedSuccess(false);
  }, [editingTransaction]);

  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const selectableCategories = categories.includes(category)
    ? categories
    : [category, ...categories];

  const validationErrors = useMemo<FormErrors>(() => {
    const errs: FormErrors = {};
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      errs.title = 'Enter a transaction title.';
    } else if (trimmedTitle.length > 80) {
      errs.title = 'Title must be 80 characters or fewer.';
    }

    if (
      !amount.trim() ||
      Number.isNaN(numericAmount) ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      errs.amount = 'Enter a valid amount greater than 0.';
    } else if (numericAmount > 1000000000) {
      errs.amount = 'Amount exceeds supported limit.';
    }

    if (!date) {
      errs.date = 'Select a transaction date.';
    }

    if (description.trim().length > 300) {
      errs.description = 'Description must be 300 characters or fewer.';
    }

    return errs;
  }, [title, amount, date, description]);

  const isFormValid = Object.keys(validationErrors).length === 0;

  const triggerShakeOnFieldError = (field: 'title' | 'amount' | 'date') => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (validationErrors[field]) {
      setShakeTrigger((n) => n + 1);
    }
  };

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const allowed = nextType === 'income' ? incomeCategories : expenseCategories;
    if (!allowed.includes(category)) {
      setCategory(allowed[0]);
    }
    setCreatingCategory(false);
    setNewCategoryName('');
    setCatError(undefined);
  };

  const handleAddCategory = async () => {
    if (!isValidCategoryName(newCategoryName)) {
      setCatError('Use 1-40 letters, numbers, spaces, or & / _ - characters.');
      setShakeTrigger((n) => n + 1);
      return;
    }
    const created = await onAddCustomCategory(type, newCategoryName);
    if (created) {
      setCategory(created);
      setCreatingCategory(false);
      setNewCategoryName('');
      setCatError(undefined);
    }
  };

  const resetForm = () => {
    setType('expense');
    setTitle('');
    setAmount('');
    setCategory('Food');
    setDate(getTodayIsoDate());
    setPaymentMethod('UPI');
    setDescription('');
    setTouched({});
    setCatError(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, amount: true, date: true });

    if (!isFormValid) {
      setShakeTrigger((n) => n + 1);
      return;
    }

    const payload = {
      title: title.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      type,
      category,
      date,
      paymentMethod,
      description: description.trim(),
    };

    await onSubmitTransaction(payload);
    setSubmittedSuccess(true);
    window.setTimeout(() => {
      resetForm();
      setSubmittedSuccess(false);
      onSuccessComplete();
    }, 420);
  };

  return (
    <motion.form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      animate={shakeTrigger > 0 ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.32 }}
      key={`form-shake-${shakeTrigger > 0 ? 'active' : 'idle'}`}
      className="p-6 space-y-4"
    >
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
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => triggerShakeOnFieldError('title')}
          aria-invalid={Boolean(touched.title && validationErrors.title)}
          placeholder={type === 'income' ? 'e.g., Monthly Salary' : 'e.g., Whole Foods Market'}
          className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm transition-all focus:outline-none focus:ring-2 ${
            touched.title && validationErrors.title
              ? 'border-[#F43F5E] focus:ring-[#F43F5E]'
              : 'border-slate-200 dark:border-slate-700 focus:ring-[#7957FF]'
          }`}
        />
        {touched.title && validationErrors.title && (
          <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
            {validationErrors.title}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="tx-amount-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Amount ({currency})
          </label>
          <input
            id="tx-amount-input"
            type="number"
            min="0.01"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => triggerShakeOnFieldError('amount')}
            aria-invalid={Boolean(touched.amount && validationErrors.amount)}
            placeholder="0.00"
            className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm font-mono-tabular transition-all focus:outline-none focus:ring-2 ${
              touched.amount && validationErrors.amount
                ? 'border-[#F43F5E] focus:ring-[#F43F5E]'
                : 'border-slate-200 dark:border-slate-700 focus:ring-[#7957FF]'
            }`}
          />
          {touched.amount && validationErrors.amount && (
            <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
              {validationErrors.amount}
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
            onChange={(e) => setDate(e.target.value)}
            onBlur={() => triggerShakeOnFieldError('date')}
            aria-invalid={Boolean(touched.date && validationErrors.date)}
            className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular transition-all focus:outline-none focus:ring-2 ${
              touched.date && validationErrors.date
                ? 'border-[#F43F5E] focus:ring-[#F43F5E]'
                : 'border-slate-200 dark:border-slate-700 focus:ring-[#7957FF]'
            }`}
          />
          {touched.date && validationErrors.date && (
            <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
              {validationErrors.date}
            </p>
          )}
        </div>
      </div>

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
                setCatError(undefined);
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
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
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
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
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
                if (catError) setCatError(undefined);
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
          {catError && (
            <p role="alert" className="text-xs text-[#F43F5E] font-medium">
              {catError}
            </p>
          )}
        </div>
      )}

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
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#7957FF] resize-none"
        />
        {validationErrors.description && (
          <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
            {validationErrors.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          Cancel
        </button>
        <motion.button
          type="submit"
          disabled={!isFormValid || submittedSuccess}
          whileTap={isFormValid ? { scale: 0.98 } : undefined}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all whitespace-nowrap ${
            submittedSuccess
              ? 'bg-[#22C55E]'
              : 'bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
          }`}
        >
          {submittedSuccess ? (
            <>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                <Check size={16} />
              </motion.span>
              <span>Saved!</span>
            </>
          ) : (
            <span>{editingTransaction ? 'Save Changes' : 'Add Transaction'}</span>
          )}
        </motion.button>
      </div>
    </motion.form>
  );
}
