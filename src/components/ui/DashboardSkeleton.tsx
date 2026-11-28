export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading financial dashboard">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-slate-200 dark:bg-[#17243A]" />
          <div className="h-4 w-72 rounded-md bg-slate-200 dark:bg-[#17243A]" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-slate-200 dark:bg-[#17243A]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 space-y-4"
          >
            <div className="flex justify-between">
              <div className="space-y-2">
                <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-[#17243A]" />
                <div className="h-7 w-32 rounded bg-slate-200 dark:bg-[#17243A]" />
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-[#17243A]" />
            </div>
            <div className="h-4 w-28 rounded bg-slate-200 dark:bg-[#17243A]" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 h-[360px] rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C]" />
        <div className="xl:col-span-5 h-[360px] rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C]" />
      </div>
    </div>
  );
}
