import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { DateFilterPreset, Transaction, TransactionType } from '../types/finance';
import { filterAndSortTransactions } from '../utils/finance';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/modals/ConfirmDialog';

const PAGE_SIZE = 8;

export function TransactionsPage() {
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
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [globalSearch, categoryFilter, typeFilter, datePreset, startDate, endDate, sortBy, sortOrder]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const filteredTotals = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') inc += tx.amount;
      else exp += tx.amount;
    }
    return { inc, exp, net: inc - exp };
  }, [filtered]);

  const toggleSort = (field: 'date' | 'amount') => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Transactions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-mono-tabular">
            {filtered.length} matching · Income{' '}
            <span className="text-[#22C55E] font-semibold">
              {formatCurrency(filteredTotals.inc, state.currency)}
            </span>{' '}
            · Expenses{' '}
            <span className="text-[#F43F5E] font-semibold">
              {formatCurrency(filteredTotals.exp, state.currency)}
            </span>{' '}
            · Net{' '}
            <span
              className={`font-semibold ${
                filteredTotals.net >= 0 ? 'text-[#22D3EE]' : 'text-[#F43F5E]'
              }`}
            >
              {formatCurrency(filteredTotals.net, state.currency, { showSign: true })}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportTransactionsCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2C] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#17243A] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openAddTransactionModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Plus size={16} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <section
        aria-label="Transaction filters"
        className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              aria-label="Search transactions"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search title, notes, method..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            >
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by date range"
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value as DateFilterPreset)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            >
              <option value="all">All Dates</option>
              <option value="this-month">This Month</option>
              <option value="last-month">Last Month</option>
              <option value="last-3-months">Last 3 Months</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div
            className="md:col-span-2 grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Filter by transaction type"
          >
            {(['all', 'income', 'expense'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-white dark:bg-[#17243A] text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {datePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="filter-start-date" className="text-xs text-slate-500 dark:text-slate-400">
                From
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-xs font-mono-tabular"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="filter-end-date" className="text-xs text-slate-500 dark:text-slate-400">
                To
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-xs font-mono-tabular"
              />
            </div>
          </div>
        )}
      </section>

      {/* Transactions Table / Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          description={
            state.transactions.length === 0
              ? 'Your transaction ledger is empty. Add your first income or expense entry.'
              : 'Try adjusting your search query or filters.'
          }
          actionLabel="Add Transaction"
          onAction={openAddTransactionModal}
        />
      ) : (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Transaction</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      <span>Date</span>
                      <ArrowDownUp size={13} />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('amount')}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                    >
                      <span>Amount</span>
                      <ArrowDownUp size={13} />
                    </button>
                  </th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {paginated.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#17243A]/60 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => openTransactionDetails(tx)}
                        className="flex items-center gap-3 text-left cursor-pointer group"
                      >
                        <CategoryIcon category={tx.category} className="w-9 h-9" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#7957FF] transition-colors">
                            {tx.title}
                          </p>
                          {tx.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                              {tx.description}
                            </p>
                          )}
                        </div>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      {tx.category}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDisplayDate(tx.date)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {tx.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-semibold capitalize ${
                          tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono-tabular font-semibold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, state.currency)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openTransactionDetails(tx)}
                          aria-label={`View details for '${tx.title}'`}
                          className="p-2 rounded-lg text-slate-400 hover:text-[#22D3EE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditTransactionModal(tx)}
                          aria-label={`Edit '${tx.title}'`}
                          className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteTx(tx)}
                          aria-label={`Delete '${tx.title}'`}
                          className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
            {paginated.map((tx) => (
              <div key={tx.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openTransactionDetails(tx)}
                    className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                  >
                    <CategoryIcon category={tx.category} className="w-9 h-9" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {tx.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tx.category} · {formatDisplayDate(tx.date)}
                      </p>
                    </div>
                  </button>
                  <span
                    className={`text-sm font-bold font-mono-tabular shrink-0 ${
                      tx.type === 'income' ? 'text-[#22C55E]' : 'text-[#F43F5E]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, state.currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {tx.paymentMethod} · <span className="capitalize">{tx.type}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openTransactionDetails(tx)}
                      aria-label={`View details for '${tx.title}'`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#22D3EE]"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTransactionModal(tx)}
                      aria-label={`Edit '${tx.title}'`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#7957FF]"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteTx(tx)}
                      aria-label={`Delete '${tx.title}'`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#F43F5E]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteTx)}
        title="Delete transaction?"
        description={
          pendingDeleteTx
            ? `This will permanently remove "${pendingDeleteTx.title}" (${formatCurrency(
                pendingDeleteTx.amount,
                state.currency
              )}) from your ledger.`
            : ''
        }
        confirmLabel="Delete Transaction"
        onCancel={() => setPendingDeleteTx(null)}
        onConfirm={async () => {
          if (pendingDeleteTx) {
            await deleteTransaction(pendingDeleteTx.id);
          }
          setPendingDeleteTx(null);
        }}
      />
    </div>
  );
}
