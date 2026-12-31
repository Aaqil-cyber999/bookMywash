import { Skeleton } from "@/components/ui/card";

export default function ServicesLoading() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl space-y-2.5">
        <Skeleton className="h-3.5 w-28 rounded-md" />
        <Skeleton className="h-9 w-80 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-96 max-w-full rounded-md" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-ink-100 bg-white dark:border-white/10 dark:bg-[#0e1629]">
            <Skeleton className="aspect-[3/2] w-full rounded-none" />
            <div className="space-y-2.5 p-5">
              <Skeleton className="h-5 w-1/2 rounded-md" />
              <Skeleton className="h-3.5 w-full rounded-md" />
              <Skeleton className="h-3.5 w-2/3 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
