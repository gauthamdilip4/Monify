import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import type { Budget } from '../types/finance';
import { formatCurrency, formatMonthLabel, getMonthKey } from '../utils/formatters';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { BudgetModal } from '../components/modals/BudgetModal';
import { ConfirmDialog } from '../components/modals/ConfirmDialog';
import { BudgetProgress } from '../components/budgets/BudgetProgress';

export function BudgetsPage() {
  const {
    currency,
    overallMonthlyBudget,
    overallBudgetStatus,
    setOverallMonthlyBudget,
    budgetStatuses,
    categoryTotals,
    deleteBudget,
  } = useBudget();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [pendingDeleteBudget, setPendingDeleteBudget] = useState<Budget | null>(null);

  const [overallInput, setOverallInput] = useState(
    overallMonthlyBudget > 0 ? String(overallMonthlyBudget) : ''
  );
  const [overallError, setOverallError] = useState<string | null>(null);

  useEffect(() => {
    setOverallInput(overallMonthlyBudget > 0 ? String(overallMonthlyBudget) : '');
  }, [overallMonthlyBudget]);

  const currentMonth = getMonthKey();

  const openCreate = () => {
    setEditingBudget(null);
    setModalOpen(true);
  };

  const openEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setModalOpen(true);
  };

  const handleSaveOverall = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = overallInput.trim();
    if (!trimmed) {
      setOverallError('Enter an overall monthly budget amount (or click Clear).');
      return;
    }
    const num = Number(trimmed);
    if (Number.isNaN(num) || !Number.isFinite(num) || num <= 0) {
      setOverallError('Enter a valid amount greater than 0.');
      return;
    }
    setOverallError(null);
    await setOverallMonthlyBudget(num);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Monthly Budgets
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Overall monthly cap and per-category spending limits for {formatMonthLabel(currentMonth)}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          <span>Add Category Budget</span>
        </motion.button>
      </div>

      {/* Overall Monthly Budget Card */}
      <section
        aria-label="Overall monthly budget"
        className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Overall Monthly Spending Cap
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tracks all {formatMonthLabel(currentMonth)} expenses against your total monthly target
            </p>
          </div>

          <form onSubmit={(e) => void handleSaveOverall(e)} noValidate className="flex flex-wrap items-start gap-2">
            <div>
              <label htmlFor="overall-budget-input" className="sr-only">
                Overall monthly budget ({currency})
              </label>
              <input
                id="overall-budget-input"
                type="number"
                min="1"
                step="any"
                value={overallInput}
                onChange={(e) => {
                  setOverallInput(e.target.value);
                  if (overallError) setOverallError(null);
                }}
                placeholder={`Monthly cap (${currency})`}
                className="w-44 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
              {overallError && (
                <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                  {overallError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7957FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
            >
              Save Cap
            </button>

            {overallMonthlyBudget > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOverallInput('');
                  setOverallError(null);
                  void setOverallMonthlyBudget(0);
                }}
                className="px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {overallBudgetStatus.limit > 0 ? (
          <BudgetProgress
            label={`Total ${formatMonthLabel(currentMonth)} Expenses`}
            spent={overallBudgetStatus.spent}
            limit={overallBudgetStatus.limit}
            percentage={overallBudgetStatus.percentage}
            status={overallBudgetStatus.status}
            currency={currency}
            heightClass="h-3"
          />
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No overall monthly cap set yet. Spent so far this month:{' '}
            <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
              {formatCurrency(overallBudgetStatus.spent, currency)}
            </span>
          </p>
        )}
      </section>

      {budgetStatuses.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Combined Category Limits
            </p>
            <p className="text-xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50 mt-1">
              {formatCurrency(categoryTotals.limitSum, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Spent in Budgeted Categories
            </p>
            <p className="text-xl font-bold font-mono-tabular text-[#7957FF] mt-1">
              {formatCurrency(categoryTotals.spentSum, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Remaining Category Allowance
            </p>
            <p
              className={`text-xl font-bold font-mono-tabular mt-1 ${
                categoryTotals.remaining < 0 ? 'text-[#F43F5E]' : 'text-[#22C55E]'
              }`}
            >
              {formatCurrency(categoryTotals.remaining, currency)}
            </p>
          </div>
        </section>
      )}

      {budgetStatuses.length === 0 ? (
        <EmptyState
          illustration="budgets"
          title="No category budgets configured"
          description="Set spending limits for Food, Rent, Shopping, Bills, or Transport to receive automatic 80% and 100% alerts."
          actionLabel="Create Category Budget"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {budgetStatuses.map(({ budget, spent, percentage, status }) => (
            <motion.article
              key={budget.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon category={budget.category} className="w-10 h-10" />
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                      {budget.category}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      Limit {formatCurrency(budget.limit, currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(budget)}
                    aria-label={`Edit '${budget.category}' budget`}
                    className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteBudget(budget)}
                    aria-label={`Delete '${budget.category}' budget`}
                    className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <BudgetProgress
                label="Monthly usage"
                spent={spent}
                limit={budget.limit}
                percentage={percentage}
                status={status}
                currency={currency}
              />
            </motion.article>
          ))}
        </div>
      )}

      <BudgetModal
        isOpen={modalOpen}
        editingBudget={editingBudget}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteBudget)}
        title="Delete budget?"
        description={
          pendingDeleteBudget
            ? `Remove the monthly ${pendingDeleteBudget.category} budget (${formatCurrency(
                pendingDeleteBudget.limit,
                currency
              )})? Existing transactions will not be deleted.`
            : ''
        }
        confirmLabel="Delete Budget"
        onCancel={() => setPendingDeleteBudget(null)}
        onConfirm={async () => {
          if (pendingDeleteBudget) {
            await deleteBudget(pendingDeleteBudget.id);
          }
          setPendingDeleteBudget(null);
        }}
      />
    </div>
  );
}
