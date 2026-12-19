import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page Not Found | MentorLagbe",
  description: "The page you are looking for does not exist.",
}

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="size-8" />
      </div>
      <p className="text-xs font-semibold tracking-wider text-primary uppercase">
        Error 404
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Page not found
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have been
        moved. Let&apos;s get you back on track.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Button
          nativeButton={false}
          className="rounded-xl"
          render={<Link href="/" />}
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          className="rounded-xl"
          render={<Link href="/tuitions" />}
        >
          Browse Tuitions
        </Button>
      </div>
    </div>
  )
}
