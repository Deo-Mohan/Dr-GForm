export function FormCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-chai space-y-4 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-2">
              <div className="skeleton-shimmer h-4 w-3/4 rounded-md" />
              <div className="skeleton-shimmer h-3 w-1/2 rounded-md" />
            </div>
            <div className="skeleton-shimmer h-5 w-16 rounded-full" />
          </div>
          <div className="space-y-2 rounded-xl bg-stone-100/70 p-3 dark:bg-zinc-950/70">
            <div className="skeleton-shimmer h-3 w-1/3 rounded" />
            <div className="skeleton-shimmer h-1.5 w-full rounded-full" />
          </div>
          <div className="flex justify-between pt-2">
            <div className="skeleton-shimmer h-7 w-20 rounded-lg" />
            <div className="flex gap-1.5">
              <div className="skeleton-shimmer h-7 w-12 rounded-lg" />
              <div className="skeleton-shimmer h-7 w-14 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export function TableSkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2.5 p-2">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="grid grid-cols-4 gap-3 rounded-xl border border-stone-100 bg-stone-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
        >
          <div className="skeleton-shimmer h-3.5 rounded" />
          <div className="skeleton-shimmer h-3.5 rounded" />
          <div className="skeleton-shimmer h-3.5 rounded" />
          <div className="skeleton-shimmer h-3.5 rounded" />
        </div>
      ))}
    </div>
  );
}

export function AiDigestSkeleton() {
  return (
    <div className="space-y-4 py-2">
      <div className="skeleton-shimmer h-10 rounded-xl" />
      <div className="space-y-2 rounded-xl border border-stone-200 p-4 dark:border-zinc-800">
        <div className="skeleton-shimmer h-4 w-36 rounded" />
        <div className="skeleton-shimmer h-3 w-full rounded" />
        <div className="skeleton-shimmer h-3 w-5/6 rounded" />
        <div className="skeleton-shimmer h-3 w-2/3 rounded" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="skeleton-shimmer h-24 rounded-xl" />
        <div className="skeleton-shimmer h-24 rounded-xl" />
      </div>
    </div>
  );
}
