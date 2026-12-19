"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function RootError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-8" />
      </div>
      <p className="text-xs font-semibold tracking-wider text-destructive uppercase">
        Something went wrong
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        We hit an unexpected error
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Don&apos;t worry — this isn&apos;t your fault. Try again, or head back
        to the homepage.
        {error.digest ? (
          <span className="mt-2 block font-mono text-xs text-muted-foreground/70">
            Error ID: {error.digest}
          </span>
        ) : null}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Button className="rounded-xl" onClick={() => retry()}>
          <RefreshCw className="size-4" />
          Try Again
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          className="rounded-xl"
          render={<Link href="/" />}
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Button>
      </div>
    </div>
  )
}
