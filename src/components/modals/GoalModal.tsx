import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import type { SavingsGoal } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

const GOAL_CATEGORIES: SavingsGoal['category'][] = [
  'Emergency',
  'Laptop',
  'Vacation',
  'Education',
  'Vehicle',
  'Home',
  'Other',
];

interface GoalModalProps {
  isOpen: boolean;
  editingGoal: SavingsGoal | null;
  onClose: () => void;
}

export function GoalModal({ isOpen, editingGoal, onClose }: GoalModalProps) {
  const { addGoal, updateGoal, state } = useFinance();
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('2027-06-30');
  const [category, setCategory] = useState<SavingsGoal['category']>('Emergency');
  const [errors, setErrors] = useState<{ name?: string; targetAmount?: string; savedAmount?: string; targetDate?: string }>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetAmount(String(editingGoal.targetAmount));
      setSavedAmount(String(editingGoal.savedAmount));
      setTargetDate(editingGoal.targetDate);
      setCategory(editingGoal.category);
    } else {
      setName('');
      setTargetAmount('');
      setSavedAmount('0');
      setTargetDate('2027-06-30');
      setCategory('Emergency');
    }
    setErrors({});
  }, [isOpen, editingGoal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const targetNum = Number(targetAmount);
    const savedNum = Number(savedAmount || 0);

    if (!name.trim()) nextErrors.name = 'Enter a goal name.';
    if (!targetAmount.trim() || Number.isNaN(targetNum) || targetNum <= 0) {
      nextErrors.targetAmount = 'Enter a target amount greater than 0.';
    }
    if (Number.isNaN(savedNum) || savedNum < 0) {
      nextErrors.savedAmount = 'Saved amount cannot be negative.';
    }
    if (!targetDate) nextErrors.targetDate = 'Select a target date.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      name: name.trim(),
      targetAmount: Math.round(targetNum),
      savedAmount: Math.round(savedNum),
      targetDate,
      category,
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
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
                id="goal-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                {editingGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close savings goal modal"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="goal-name-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Goal Name
                </label>
                <input
                  id="goal-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="e.g., Emergency Fund, New Laptop"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                />
                {errors.name && <p role="alert" className="text-xs text-[#F43F5E] mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="goal-target-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Target ({state.currency})
                  </label>
                  <input
                    id="goal-target-input"
                    type="number"
                    min="1"
                    value={targetAmount}
                    onChange={(e) => {
                      setTargetAmount(e.target.value);
                      if (errors.targetAmount) setErrors((p) => ({ ...p, targetAmount: undefined }));
                    }}
                    placeholder="100000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  {errors.targetAmount && <p role="alert" className="text-xs text-[#F43F5E] mt-1">{errors.targetAmount}</p>}
                </div>

                <div>
                  <label
                    htmlFor="goal-saved-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Current Saved ({state.currency})
                  </label>
                  <input
                    id="goal-saved-input"
                    type="number"
                    min="0"
                    value={savedAmount}
                    onChange={(e) => {
                      setSavedAmount(e.target.value);
                      if (errors.savedAmount) setErrors((p) => ({ ...p, savedAmount: undefined }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  {errors.savedAmount && <p role="alert" className="text-xs text-[#F43F5E] mt-1">{errors.savedAmount}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="goal-category-select"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Goal Type
                  </label>
                  <select
                    id="goal-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SavingsGoal['category'])}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="goal-date-input"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Target Date
                  </label>
                  <input
                    id="goal-date-input"
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  {errors.targetDate && <p role="alert" className="text-xs text-[#F43F5E] mt-1">{errors.targetDate}</p>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface AddFundsModalProps {
  goal: SavingsGoal | null;
  onClose: () => void;
}

export function AddFundsModal({ goal, onClose }: AddFundsModalProps) {
  const { contributeToGoal, state } = useFinance();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAmount('');
    setError(null);
  }, [goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;
    const val = Number(amount);
    if (!amount.trim() || Number.isNaN(val) || val <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    contributeToGoal(goal.id, Math.round(val));
    onClose();
  };

  return (
    <AnimatePresence>
      {goal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-funds-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 id="add-funds-title" className="text-base font-bold text-slate-900 dark:text-slate-50">
                Add Money to {goal.name}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Dismiss dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current progress:{' '}
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(goal.savedAmount, state.currency)}
                </span>{' '}
                of{' '}
                <span className="font-mono-tabular">
                  {formatCurrency(goal.targetAmount, state.currency)}
                </span>
              </p>

              <div>
                <label
                  htmlFor="add-funds-amount"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Contribution Amount ({state.currency})
                </label>
                <input
                  id="add-funds-amount"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g., 10000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#22D3EE]"
                />
                {error && <p role="alert" className="text-xs text-[#F43F5E] mt-1">{error}</p>}
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#22D3EE] hover:opacity-95 cursor-pointer"
                >
                  Add Funds
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
