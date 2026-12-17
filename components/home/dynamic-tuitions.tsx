"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, RefreshCw } from "lucide-react"

import { Reveal } from "@/components/home/motion"
import { TuitionCard } from "@/components/tuitions/tuition-card"
import { Button } from "@/components/ui/button"
import type { TuitionItem } from "@/lib/tuitions"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"

interface TuitionsApiResponse {
  tuitions?: TuitionItem[]
}

type RawTuition = TuitionItem & {
  _id?: string
  activeStatus?: string | boolean
}

// Same active check as the Browse Tuitions page
function isTuitionActive(tuition: RawTuition): boolean {
  if (typeof tuition.activeStatus === "string") {
    return tuition.activeStatus.toLowerCase() === "active"
  }
  if (typeof tuition.activeStatus === "boolean") return tuition.activeStatus
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  return tuition.status?.toLowerCase() === "active"
}

// Mongo ObjectIds are fixed-width hex — comparing them sorts chronologically
function newestFirst(a: RawTuition, b: RawTuition): number {
  const keyA = a._id ?? ""
  const keyB = b._id ?? ""
  if (keyA === keyB) return 0
  return keyA > keyB ? -1 : 1
}

export function DynamicTuitions() {
  const [tuitions, setTuitions] = useState<TuitionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  const handleRetry = useCallback(() => {
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadFeaturedTuitions() {
      setIsLoading(true)
      setEmptyMessage(null)
      try {
        const response = await fetch(`${BASE_URL}/tuitions`, {
          signal: controller.signal,
          cache: "no-store",
        })

        if (!response.ok) {
          setTuitions([])
          setEmptyMessage(
            "No featured tuitions are available yet. Approved and active listings from MongoDB will appear here once the API is connected."
          )
          return
        }

        const data = (await response.json()) as
          TuitionsApiResponse | TuitionItem[]
        const items = (Array.isArray(data) ? data : (data.tuitions ?? []))
          .filter(
            (item) =>
              item.approvalStatus === "approved" &&
              isTuitionActive(item as RawTuition)
          )
          .sort(newestFirst)
          .slice(0, 6)

        setTuitions(items)
        if (items.length === 0) {
          setEmptyMessage(
            "No approved and active tuition listings are available right now. Check back soon."
          )
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        setTuitions([])
        setEmptyMessage(
          "Unable to load tuition listings right now. Please try again shortly."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadFeaturedTuitions()
    return () => controller.abort()
  }, [reloadTick])

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Featured Listings
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground">
              Latest Approved &amp; Active Tuitions
            </h2>
          </div>

          <Button
            variant="outline"
            nativeButton={false}
            className="w-fit gap-2 rounded-xl"
            render={<Link href="/tuitions" />}
          >
            Browse All Tuitions
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Reveal>

      {isLoading ? (
        <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-border/70 bg-muted/45"
            />
          ))}
        </div>
      ) : tuitions.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-6" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="text-lg font-bold text-foreground">
              No Tuitions Available Right Now
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {emptyMessage}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" />
              Refresh
            </Button>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/sign-up" />}
            >
              Join as a Tutor
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tuitions.map((tuition, idx) => (
            <Reveal
              key={
                (tuition as RawTuition)._id ?? tuition.id ?? `tuition-${idx}`
              }
              delayMs={idx * 55}
              className="h-full"
            >
              <TuitionCard tuition={tuition} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  )
}
