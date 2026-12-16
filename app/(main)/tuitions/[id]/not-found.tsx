import Link from "next/link"
import { ArrowLeft, BookOpen } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function TuitionNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <BookOpen className="size-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Tuition Not Found
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This tuition listing may have been removed or is no longer available.
      </p>
      <Button
        nativeButton={false}
        className="mt-2 rounded-xl"
        render={<Link href="/tuitions" />}
      >
        <ArrowLeft className="size-4" />
        Back to Browse Tuitions
      </Button>
    </div>
  )
}
