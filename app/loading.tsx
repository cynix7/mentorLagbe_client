import { Spinner } from "@/components/ui/spinner"

export default function RootLoading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24">
      <Spinner className="size-8" />
      <p className="text-sm text-muted-foreground">Loading…</p>
    </div>
  )
}
