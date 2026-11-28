import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';

export function useBudget() {
  const {
    state,
    budgetStatuses,
    overallBudgetStatus,
    setOverallMonthlyBudget,
    addBudget,
    updateBudget,
    deleteBudget,
  } = useFinance();

  const categoryTotals = useMemo(() => {
    const limitSum = budgetStatuses.reduce((s, b) => s + b.budget.limit, 0);
    const spentSum = budgetStatuses.reduce((s, b) => s + b.spent, 0);
    return { limitSum, spentSum, remaining: limitSum - spentSum };
  }, [budgetStatuses]);

  return {
    currency: state.currency,
    overallMonthlyBudget: state.overallMonthlyBudget,
    overallBudgetStatus,
    setOverallMonthlyBudget,
    budgetStatuses,
    categoryTotals,
    addBudget,
    updateBudget,
    deleteBudget,
  };
}
