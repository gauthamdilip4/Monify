import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import type { Budget, ExpenseCategory } from '../../types/finance';
import { isValidCategoryName } from '../../utils/validation';

interface BudgetModalProps {
  isOpen: boolean;
  editingBudget: Budget | null;
  onClose: () => void;
}

export function BudgetModal({ isOpen, editingBudget, onClose }: BudgetModalProps) {
  const { addBudget, updateBudget, addCustomCategory, expenseCategories, state } = useFinance();
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [catError, setCatError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBudget) {
      setCategory(editingBudget.category);
      setLimit(String(editingBudget.limit));
    } else {
      const used = new Set(state.budgets.map((b) => b.category));
      const available = expenseCategories.find((c) => !used.has(c)) ?? expenseCategories[0] ?? 'Food';
      setCategory(available);
      setLimit('');
    }
    setCreatingCategory(false);
    setNewCategoryName('');
    setCatError(null);
    setError(null);
  }, [isOpen, editingBudget, state.budgets, expenseCategories]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectableCategories = expenseCategories.includes(category)
    ? expenseCategories
    : [category, ...expenseCategories];

  const handleAddCategory = async () => {
    if (!isValidCategoryName(newCategoryName)) {
      setCatError('Use 1-40 letters, numbers, spaces, or & / _ - characters.');
      return;
    }
    const created = await addCustomCategory('expense', newCategoryName);
    if (created) {
      setCategory(created);
      setCreatingCategory(false);
      setNewCategoryName('');
      setCatError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericLimit = Number(limit);
    if (!limit.trim() || Number.isNaN(numericLimit) || !Number.isFinite(numericLimit) || numericLimit <= 0) {
      setError('Enter a valid monthly budget limit greater than 0.');
      return;
    }

    if (editingBudget) {
      void updateBudget(editingBudget.id, Math.round(numericLimit));
    } else {
      void addBudget({ category, limit: Math.round(numericLimit), month: 'monthly' });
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
          aria-labelledby="budget-modal-title"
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
                id="budget-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                {editingBudget ? `Edit ${editingBudget.category} Budget` : 'Create Monthly Budget'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close budget modal"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="budget-category-select"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Category
                  </label>
                  {!editingBudget && (
                    <button
                      type="button"
                      onClick={() => {
                        setCreatingCategory((v) => !v);
                        setCatError(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7957FF] hover:underline cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>{creatingCategory ? 'Cancel' : 'New Category'}</span>
                    </button>
                  )}
                </div>
                <select
                  id="budget-category-select"
                  value={category}
                  disabled={Boolean(editingBudget)}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF] disabled:opacity-60"
                >
                  {selectableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {creatingCategory && !editingBudget && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A]/60 p-3 space-y-2">
                  <label
                    htmlFor="budget-new-category-input"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Create Custom Expense Category
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="budget-new-category-input"
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => {
                        setNewCategoryName(e.target.value);
                        if (catError) setCatError(null);
                      }}
                      placeholder="e.g., Subscriptions"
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
                  htmlFor="budget-limit-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Monthly Limit ({state.currency})
                </label>
                <input
                  id="budget-limit-input"
                  type="number"
                  min="1"
                  step="any"
                  value={limit}
                  onChange={(e) => {
                    setLimit(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g., 15000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                />
                {error && (
                  <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                    {error}
                  </p>
                )}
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
                  {editingBudget ? 'Update Limit' : 'Save Budget'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
