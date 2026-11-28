import { useEffect, useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { DateFilterPreset, Transaction, TransactionType } from '../types/finance';
import { filterAndSortTransactions } from '../utils/finance';

export const TRANSACTIONS_PAGE_SIZE = 8;

export function useTransactions(pageSize: number = TRANSACTIONS_PAGE_SIZE) {
  const {
    state,
    expenseCategories,
    incomeCategories,
    globalSearch,
    setGlobalSearch,
    openAddTransactionModal,
    openEditTransactionModal,
    openTransactionDetails,
    deleteTransaction,
    exportTransactionsCsv,
  } = useFinance();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [datePreset, setDatePreset] = useState<DateFilterPreset>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const allCategories = useMemo(() => {
    const used = state.transactions.map((t) => t.category);
    return ['All', ...Array.from(new Set([...expenseCategories, ...incomeCategories, ...used]))];
  }, [expenseCategories, incomeCategories, state.transactions]);

  const filtered = useMemo(
    () =>
      filterAndSortTransactions(state.transactions, {
        search: globalSearch,
        category: categoryFilter,
        type: typeFilter,
        datePreset,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      }),
    [
      state.transactions,
      globalSearch,
      categoryFilter,
      typeFilter,
      datePreset,
      startDate,
      endDate,
      sortBy,
      sortOrder,
    ]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [globalSearch, categoryFilter, typeFilter, datePreset, startDate, endDate, sortBy, sortOrder]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const totals = useMemo(() => {
    let income = 0;
    let expenses = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expenses += tx.amount;
    }
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  const toggleSort = (field: 'date' | 'amount') => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const resetFilters = () => {
    setGlobalSearch('');
    setCategoryFilter('All');
    setTypeFilter('all');
    setDatePreset('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('desc');
  };

  const hasActiveFilters =
    Boolean(globalSearch.trim()) ||
    categoryFilter !== 'All' ||
    typeFilter !== 'all' ||
    datePreset !== 'all';

  return {
    transactions: state.transactions,
    currency: state.currency,
    filtered,
    paginated,
    totals,
    allCategories,
    search: globalSearch,
    setSearch: setGlobalSearch,
    categoryFilter,
    setCategoryFilter,
    typeFilter,
    setTypeFilter,
    datePreset,
    setDatePreset,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    sortBy,
    sortOrder,
    toggleSort,
    page,
    setPage,
    totalPages,
    hasActiveFilters,
    resetFilters,
    openAddTransactionModal,
    openEditTransactionModal,
    openTransactionDetails,
    deleteTransaction: (tx: Transaction | string) =>
      deleteTransaction(typeof tx === 'string' ? tx : tx.id),
    exportCsv: () => exportTransactionsCsv(filtered),
  };
}
