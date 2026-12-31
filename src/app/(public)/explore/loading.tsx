import { Skeleton } from "@/components/ui/card";

export default function ExploreLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#060a14]">
      <div className="border-b border-ink-100 dark:border-white/10">
        <div className="container-page flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52 rounded-lg" />
            <Skeleton className="h-4 w-36 rounded-md" />
          </div>
          <Skeleton className="h-11 w-full rounded-full sm:w-80" />
        </div>
      </div>

      <div className="border-b border-ink-100 dark:border-white/10">
        <div className="container-page flex gap-2 overflow-hidden py-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 shrink-0 rounded-full" />
          ))}
        </div>
      </div>

      <div className="container-page grid gap-6 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-3 rounded-2xl border border-ink-100 bg-white p-2.5 sm:p-3 dark:border-white/10 dark:bg-[#0e1629]">
              <Skeleton className="h-24 w-28 shrink-0 rounded-xl sm:h-28 sm:w-36" />
              <div className="flex flex-1 flex-col justify-between py-1">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                  <Skeleton className="h-3 w-full rounded-md" />
                  <Skeleton className="h-3 w-1/3 rounded-md" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="hidden h-[calc(100vh-180px)] rounded-3xl lg:block" />
      </div>
    </div>
  );
}
