import { Download, Plus } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { formatCurrency } from '../utils/formatters';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { TransactionList } from '../components/transactions/TransactionList';

export function TransactionsPage() {
  const {
    transactions,
    currency,
    filtered,
    paginated,
    totals,
    allCategories,
    search,
    setSearch,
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
    deleteTransaction,
    exportCsv,
  } = useTransactions();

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
              {formatCurrency(totals.income, currency)}
            </span>{' '}
            · Expenses{' '}
            <span className="text-[#F43F5E] font-semibold">
              {formatCurrency(totals.expenses, currency)}
            </span>{' '}
            · Net{' '}
            <span
              className={`font-semibold ${
                totals.net >= 0 ? 'text-[#22D3EE]' : 'text-[#F43F5E]'
              }`}
            >
              {formatCurrency(totals.net, currency, { showSign: true })}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={exportCsv}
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

      <TransactionFilters
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={allCategories}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        datePreset={datePreset}
        onDatePresetChange={setDatePreset}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <TransactionList
        transactions={paginated}
        totalCount={transactions.length}
        currency={currency}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onToggleSort={toggleSort}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={openAddTransactionModal}
        onView={openTransactionDetails}
        onEdit={openEditTransactionModal}
        onDelete={deleteTransaction}
      />
    </div>
  );
}
