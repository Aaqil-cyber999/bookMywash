import { Skeleton } from "@/components/ui/card";

export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#060a14]">
      <div className="-mt-[80px]">
        <Skeleton className="h-[280px] w-full rounded-none sm:h-[380px]" />
        <div className="relative z-10 -mt-12 rounded-t-[2rem] bg-white pt-6 pb-5 sm:-mt-14 sm:rounded-t-[2.5rem] dark:bg-[#060a14]">
          <div className="container-page space-y-3">
            <Skeleton className="h-8 w-64 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
            <div className="flex gap-2.5 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-24 shrink-0 rounded-xl sm:h-20 sm:w-32" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <Skeleton className="h-7 w-40 rounded-lg" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="hidden h-[360px] rounded-3xl lg:block" />
      </div>
    </div>
  );
}
