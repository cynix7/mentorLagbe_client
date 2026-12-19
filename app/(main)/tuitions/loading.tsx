import { Skeleton } from "@/components/ui/skeleton"

export default function TuitionsLoading() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-8 w-56" />

      {/* Filter bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border/85 bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-12">
        <Skeleton className="h-10 sm:col-span-2 lg:col-span-5" />
        <Skeleton className="h-10 lg:col-span-3" />
        <Skeleton className="h-10 lg:col-span-2" />
        <Skeleton className="h-10 lg:col-span-2" />
      </div>

      {/* Results */}
      <div className="grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-64 rounded-2xl border border-border/70 bg-muted/45"
          />
        ))}
      </div>
    </div>
  )
}
