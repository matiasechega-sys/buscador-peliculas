export default function MovieDetailLoading() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-4 w-32 animate-pulse rounded bg-black/10 dark:bg-white/10" />

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="aspect-[2/3] w-full max-w-[260px] shrink-0 animate-pulse rounded-xl bg-black/10 dark:bg-white/10" />

        <div className="flex flex-1 flex-col gap-4">
          <div className="space-y-2">
            <div className="h-7 w-3/4 animate-pulse rounded bg-black/10 dark:bg-white/10" />
            <div className="h-4 w-24 animate-pulse rounded bg-black/10 dark:bg-white/10" />
          </div>
          <div className="flex gap-2">
            <div className="h-7 w-16 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-7 w-20 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full animate-pulse rounded bg-black/10 dark:bg-white/10" />
            <div className="h-3.5 w-full animate-pulse rounded bg-black/10 dark:bg-white/10" />
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-black/10 dark:bg-white/10" />
          </div>
        </div>
      </div>
    </main>
  );
}
