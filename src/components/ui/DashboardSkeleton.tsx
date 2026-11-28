export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading financial dashboard" role="status">
      <div className="h-32 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-6 w-52 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-72 max-w-full rounded-md skeleton-shimmer" />
        </div>
        <div className="h-10 w-36 rounded-xl skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-5 space-y-4"
          >
            <div className="flex justify-between">
              <div className="space-y-2">
                <div className="h-3.5 w-24 rounded skeleton-shimmer" />
                <div className="h-7 w-32 rounded skeleton-shimmer" />
              </div>
              <div className="w-10 h-10 rounded-xl skeleton-shimmer" />
            </div>
            <div className="h-4 w-28 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 h-[360px] rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 flex flex-col justify-between">
          <div className="h-5 w-44 rounded skeleton-shimmer" />
          <div className="h-60 w-full rounded-xl skeleton-shimmer" />
        </div>
        <div className="xl:col-span-5 h-[360px] rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 flex flex-col justify-between">
          <div className="h-5 w-40 rounded skeleton-shimmer" />
          <div className="h-52 w-52 mx-auto rounded-full skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
