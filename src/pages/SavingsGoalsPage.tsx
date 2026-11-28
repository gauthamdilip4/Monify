import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Car,
  GraduationCap,
  Home,
  Laptop,
  Pencil,
  PiggyBank,
  Plane,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { SavingsGoal } from '../types/finance';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';
import { EmptyState } from '../components/ui/EmptyState';
import { AddFundsModal, GoalModal } from '../components/modals/GoalModal';
import { ConfirmDialog } from '../components/modals/ConfirmDialog';

function GoalIcon({ category }: { category: SavingsGoal['category'] }) {
  switch (category) {
    case 'Laptop':
      return <Laptop size={16} />;
    case 'Emergency':
      return <ShieldCheck size={16} />;
    case 'Vacation':
      return <Plane size={16} />;
    case 'Education':
      return <GraduationCap size={16} />;
    case 'Vehicle':
      return <Car size={16} />;
    case 'Home':
      return <Home size={16} />;
    default:
      return <PiggyBank size={16} />;
  }
}

function CircularProgressRing({ percentage }: { percentage: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
        <defs>
          <linearGradient id="goalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7957FF" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-slate-100 dark:stroke-[#080D1A]"
        />
        <motion.circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          strokeWidth="8"
          stroke="url(#goalRingGrad)"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute text-sm font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

export function SavingsGoalsPage() {
  const { state, deleteGoal } = useFinance();
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [fundingGoal, setFundingGoal] = useState<SavingsGoal | null>(null);
  const [pendingDeleteGoal, setPendingDeleteGoal] = useState<SavingsGoal | null>(null);

  const openCreate = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const openEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Savings Goals
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track milestones and fund your upcoming financial targets
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus size={16} />
          <span>New Savings Goal</span>
        </button>
      </div>

      {state.savingsGoals.length === 0 ? (
        <EmptyState
          illustration="goals"
          title="No savings goals created"
          description="Set targets for an emergency reserve, new laptop, vacation, or education fund."
          actionLabel="Create First Goal"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.savingsGoals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, (goal.savedAmount / goal.targetAmount) * 100)
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const isComplete = goal.savedAmount >= goal.targetAmount;

            return (
              <article
                key={goal.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <CircularProgressRing percentage={pct} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#22D3EE]">
                        <GoalIcon category={goal.category} />
                        <span>{goal.category}</span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mt-0.5 truncate">
                        {goal.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-mono-tabular">
                        <Calendar size={13} />
                        <span>Target {formatDisplayDate(goal.targetDate)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      aria-label={`Edit '${goal.name}' goal`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteGoal(goal)}
                      aria-label={`Delete '${goal.name}' goal`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="font-mono-tabular">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(goal.savedAmount, state.currency)}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        / {formatCurrency(goal.targetAmount, state.currency)}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isComplete
                        ? 'Goal achieved!'
                        : `${formatCurrency(remaining, state.currency)} remaining`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFundingGoal(goal)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#22D3EE] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <Plus size={14} />
                    <span>Add Money</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={goalModalOpen}
        editingGoal={editingGoal}
        onClose={() => setGoalModalOpen(false)}
      />

      <AddFundsModal
        goal={fundingGoal}
        onClose={() => setFundingGoal(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteGoal)}
        title="Delete savings goal?"
        description={
          pendingDeleteGoal
            ? `Permanently delete "${pendingDeleteGoal.name}" (${formatCurrency(
                pendingDeleteGoal.savedAmount,
                state.currency
              )} saved)?`
            : ''
        }
        confirmLabel="Delete Goal"
        onCancel={() => setPendingDeleteGoal(null)}
        onConfirm={async () => {
          if (pendingDeleteGoal) {
            await deleteGoal(pendingDeleteGoal.id);
          }
          setPendingDeleteGoal(null);
        }}
      />
    </div>
  );
}
