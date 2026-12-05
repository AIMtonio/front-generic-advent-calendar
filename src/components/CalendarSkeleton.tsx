export default function CalendarSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
      {Array.from({ length: 31 }).map((_, i) => (
        <div
          key={i}
          className="aspect-square animate-pulse rounded-2xl bg-zinc-200/60 dark:bg-zinc-800/60"
        />
      ))}
    </div>
  );
}
