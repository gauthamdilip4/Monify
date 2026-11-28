import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { Budget } from '../types/finance';
import { formatCurrency, formatMonthLabel, getMonthKey } from '../utils/formatters';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { BudgetModal } from '../components/modals/BudgetModal';
import { ConfirmDialog } from '../components/modals/ConfirmDialog';

export function BudgetsPage() {
  const { state, budgetStatuses, deleteBudget } = useFinance();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [pendingDeleteBudget, setPendingDeleteBudget] = useState<Budget | null>(null);

  const currentMonth = getMonthKey();

  const totals = useMemo(() => {
    const limitSum = budgetStatuses.reduce((s, b) => s + b.budget.limit, 0);
    const spentSum = budgetStatuses.reduce((s, b) => s + b.spent, 0);
    return { limitSum, spentSum, remaining: limitSum - spentSum };
  }, [budgetStatuses]);

  const openCreate = () => {
    setEditingBudget(null);
    setModalOpen(true);
  };

  const openEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Monthly Budgets
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Category spending caps and threshold alerts for {formatMonthLabel(currentMonth)}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          <span>Create Budget</span>
        </button>
      </div>

      {budgetStatuses.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Monthly Limit
            </p>
            <p className="text-xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50 mt-1">
              {formatCurrency(totals.limitSum, state.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Spent in Budgeted Categories
            </p>
            <p className="text-xl font-bold font-mono-tabular text-[#7957FF] mt-1">
              {formatCurrency(totals.spentSum, state.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Remaining Allowance
            </p>
            <p
              className={`text-xl font-bold font-mono-tabular mt-1 ${
                totals.remaining < 0 ? 'text-[#F43F5E]' : 'text-[#22C55E]'
              }`}
            >
              {formatCurrency(totals.remaining, state.currency)}
            </p>
          </div>
        </section>
      )}

      {budgetStatuses.length === 0 ? (
        <EmptyState
          illustration="budgets"
          title="No monthly budgets configured"
          description="Set spending limits for Food, Shopping, Bills, or Transportation to receive automatic 80% and 100% alerts."
          actionLabel="Create First Budget"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {budgetStatuses.map(({ budget, spent, remaining, percentage, status }) => {
            const barWidth = Math.min(100, percentage);
            const barColor =
              status === 'exceeded'
                ? '#F43F5E'
                : status === 'warning'
                ? '#F59E0B'
                : '#7957FF';

            return (
              <article
                key={budget.id}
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
                        Limit {formatCurrency(budget.limit, state.currency)}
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

                <div>
                  <div className="flex items-baseline justify-between text-xs mb-2 font-mono-tabular">
                    <span className="text-slate-700 dark:text-slate-200 font-semibold">
                      {formatCurrency(spent, state.currency)} spent
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {percentage}%
                    </span>
                  </div>

                  <div
                    className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#080D1A] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={Math.min(100, Math.round(percentage))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${budget.category} budget usage`}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  {status === 'exceeded' ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#F43F5E]">
                      <AlertOctagon size={14} />
                      <span>Over budget (100%+)</span>
                    </span>
                  ) : status === 'warning' ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
                      <AlertTriangle size={14} />
                      <span>Approaching limit (80%+)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#22C55E]">
                      <CheckCircle2 size={14} />
                      <span>On track</span>
                    </span>
                  )}

                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {remaining >= 0
                      ? `${formatCurrency(remaining, state.currency)} left`
                      : `${formatCurrency(Math.abs(remaining), state.currency)} over`}
                  </span>
                </div>
              </article>
            );
          })}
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
                state.currency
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
