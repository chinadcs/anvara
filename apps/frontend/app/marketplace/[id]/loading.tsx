export default function AdSlotDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="skeleton h-3.5 w-30 rounded" />

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 flex flex-col gap-3">
            <div className="skeleton h-7 w-[55%] rounded-xl" />
            <div className="skeleton h-3.5 w-[38%] rounded" />
          </div>

          <div className="skeleton h-6.5 w-[80px] rounded-full" />
        </div>

        <div className="flex flex-col gap-2">
          <div className="skeleton h-3.5 w-full rounded" />
          <div className="skeleton h-3.5 w-[80%] rounded" />
          <div className="skeleton h-3.5 w-[65%] rounded" />
        </div>

        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="skeleton h-4 w-25 rounded" />

          <div className="flex flex-col items-end gap-2">
            <div className="skeleton h-8 w-22.5 rounded-2xl" />
            <div className="skeleton h-3 w-15 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}