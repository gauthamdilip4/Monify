import { FileDown } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { CategoryBarChart } from '../components/charts/CategoryBarChart';
import { FinancialTrendsChart } from '../components/charts/FinancialTrendsChart';
import { ExpenseDonutChart } from '../components/charts/ExpenseDonutChart';
import { MonthlySavingsLineChart } from '../components/charts/MonthlySavingsLineChart';
import { formatMonthLabel, getMonthKey } from '../utils/formatters';

export function AnalyticsPage() {
  const { insights, downloadMonthlyReport } = useFinance();
  const currentMonth = getMonthKey();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Analytics &amp; Insights
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Spending patterns, trend lines, and computed observations for {formatMonthLabel(currentMonth)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadMonthlyReport(currentMonth)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <FileDown size={16} />
          <span>Download Monthly Report</span>
        </button>
      </div>

      {/* Deterministic Financial Insights Grid */}
      <section aria-label="Computed financial insights">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {insights.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-4 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.title}
                </p>
                <p
                  className={`text-lg font-bold font-mono-tabular mt-1.5 ${
                    item.tone === 'positive'
                      ? 'text-[#22C55E]'
                      : item.tone === 'negative'
                      ? 'text-[#F43F5E]'
                      : item.tone === 'warning'
                      ? 'text-amber-500'
                      : 'text-slate-900 dark:text-slate-50'
                  }`}
                >
                  {item.value}
                </p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Bar + Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <CategoryBarChart />
        </div>
        <div className="xl:col-span-5">
          <ExpenseDonutChart scope="all-time" />
        </div>
      </div>

      {/* Monthly Savings Line Chart + Financial Trends Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <MonthlySavingsLineChart />
        <FinancialTrendsChart />
      </div>
    </div>
  );
}
