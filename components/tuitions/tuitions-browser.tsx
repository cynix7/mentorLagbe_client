"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react"

import {
  TUITION_MODE_BADGE_STYLES,
  TuitionCard,
} from "@/components/tuitions/tuition-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { TuitionItem } from "@/lib/tuitions"
import { cn } from "@/lib/utils"

const DEFAULT_SUBJECTS = ["Math", "Physics", "Programming", "IELTS"]
const DEFAULT_CLASS_LEVELS = [
  "SSC",
  "HSC",
  "O-Level",
  "A-Level",
  "Admission",
  "University",
]

interface TuitionsApiResponse {
  tuitions?: TuitionItem[]
}

interface TuitionsBrowserProps {
  initialQuery?: string
}

function normalizeMode(mode: TuitionItem["mode"]): "Online" | "Offline" {
  return mode === "Online" ? "Online" : "Offline"
}

export function TuitionsBrowser({ initialQuery = "" }: TuitionsBrowserProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedSubject, setSelectedSubject] = useState("All")
  const [selectedClassLevel, setSelectedClassLevel] = useState("All")
  const [selectedMode, setSelectedMode] = useState("All")

  const [allApprovedActive, setAllApprovedActive] = useState<TuitionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)
  const [selectedTuition, setSelectedTuition] = useState<TuitionItem | null>(
    null
  )

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedSubject !== "All" ||
    selectedClassLevel !== "All" ||
    selectedMode !== "All"

  const resetFilters = useCallback(() => {
    setSearchQuery("")
    setSelectedSubject("All")
    setSelectedClassLevel("All")
    setSelectedMode("All")
  }, [])

  const handleRetry = useCallback(() => {
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadTuitions() {
      setIsLoading(true)
      setStatusMessage(null)
      try {
        const response = await fetch("/api/tuitions", {
          signal: controller.signal,
        })

        if (!response.ok) {
          setAllApprovedActive([])
          setStatusMessage(
            "No tuition listings are available yet. Approved and active posts from MongoDB will appear here once the API is connected."
          )
          return
        }

        const data = (await response.json()) as
          TuitionsApiResponse | TuitionItem[]
        const rawItems = Array.isArray(data) ? data : (data.tuitions ?? [])

        const approvedActive = rawItems.filter(
          (item) => item.approvalStatus === "approved" && item.isActive === true
        )

        setAllApprovedActive(approvedActive)
        if (approvedActive.length === 0) {
          setStatusMessage(
            "No approved and active tuition listings are available right now."
          )
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        setAllApprovedActive([])
        setStatusMessage(
          "Unable to reach the tuitions service right now. Please try again shortly."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadTuitions()
    return () => controller.abort()
  }, [reloadTick])

  const subjectOptions = useMemo(() => {
    const unique = new Set<string>(DEFAULT_SUBJECTS)
    for (const item of allApprovedActive) {
      if (item.subject) unique.add(item.subject)
    }
    return Array.from(unique)
  }, [allApprovedActive])

  const classLevelOptions = useMemo(() => {
    const unique = new Set<string>(DEFAULT_CLASS_LEVELS)
    for (const item of allApprovedActive) {
      if (item.classLevel) unique.add(item.classLevel)
    }
    return Array.from(unique)
  }, [allApprovedActive])

  const filteredTuitions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return allApprovedActive.filter((item) => {
      const matchesSearch =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subject.toLowerCase().includes(normalizedQuery)

      const matchesSubject =
        selectedSubject === "All" ||
        item.subject.toLowerCase() === selectedSubject.toLowerCase()

      const matchesClassLevel =
        selectedClassLevel === "All" ||
        item.classLevel.toLowerCase().includes(selectedClassLevel.toLowerCase())

      const matchesMode =
        selectedMode === "All" || normalizeMode(item.mode) === selectedMode

      return matchesSearch && matchesSubject && matchesClassLevel && matchesMode
    })
  }, [
    allApprovedActive,
    searchQuery,
    selectedSubject,
    selectedClassLevel,
    selectedMode,
  ])

  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-3">
              <Badge
                variant="outline"
                className="gap-1.5 border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
              >
                <ShieldCheck className="size-3.5" />
                Approved &amp; Active Tuitions
              </Badge>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Browse Tuitions
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                Search by title or subject and filter approved, active listings
                by subject, class level, or mode.
              </p>
            </div>

            <Button
              size="lg"
              nativeButton={false}
              className="w-fit gap-2 rounded-xl"
              render={<Link href="/sign-up" />}
            >
              Join as a Tutor
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border/85 bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title or subject..."
              aria-label="Search tuitions by title or subject"
              className="h-10 rounded-xl pl-9"
            />
          </div>

          <select
            aria-label="Filter by subject"
            value={selectedSubject}
            onChange={(event) => setSelectedSubject(event.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:col-span-2"
          >
            <option value="All">All Subjects</option>
            {subjectOptions.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by class level"
            value={selectedClassLevel}
            onChange={(event) => setSelectedClassLevel(event.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:col-span-3"
          >
            <option value="All">All Class Levels</option>
            {classLevelOptions.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by mode"
            value={selectedMode}
            onChange={(event) => setSelectedMode(event.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:col-span-2"
          >
            <option value="All">All Modes</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing{" "}
            <strong className="text-foreground">
              {filteredTuitions.length}
            </strong>{" "}
            of{" "}
            <strong className="text-foreground">
              {allApprovedActive.length}
            </strong>{" "}
            approved &amp; active tuitions
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 gap-1 px-2 text-xs text-primary hover:text-primary"
            >
              <RotateCcw className="size-3" />
              Reset Filters
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-2xl border border-border/70 bg-muted/45"
              />
            ))}
          </div>
        ) : filteredTuitions.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="size-6" />
            </div>
            <div className="max-w-md space-y-1.5">
              <p className="text-base font-semibold text-foreground">
                No Approved Tuitions Found
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {allApprovedActive.length === 0
                  ? (statusMessage ??
                    "Approved and active tuition listings will appear here once published.")
                  : "No listings match your current search or filter selection."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear Filters
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleRetry}>
                <RefreshCw className="size-4" />
                Refresh
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredTuitions.map((tuition) => (
              <TuitionCard
                key={tuition.id}
                tuition={tuition}
                onViewDetails={setSelectedTuition}
              />
            ))}
          </div>
        )}
      </section>

      <Sheet
        open={selectedTuition !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTuition(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          {selectedTuition && (
            <>
              <SheetHeader className="border-b border-border/80 pb-4 text-left">
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-semibold",
                      TUITION_MODE_BADGE_STYLES[selectedTuition.mode]
                    )}
                  >
                    {normalizeMode(selectedTuition.mode)}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="gap-1 border-primary/30 bg-primary/10 text-primary"
                  >
                    <CheckCircle2 className="size-3" />
                    Approved &amp; Active
                  </Badge>
                </div>
                <SheetTitle className="mt-2 text-xl font-bold">
                  {selectedTuition.title}
                </SheetTitle>
                <SheetDescription>
                  {selectedTuition.classLevel} · {selectedTuition.subject}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col justify-between gap-6 p-4">
                <div className="space-y-5">
                  <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Monthly Fee
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-primary">
                      {selectedTuition.salaryLabel ||
                        (typeof (
                          selectedTuition.monthlyFee ?? selectedTuition.salary
                        ) === "number"
                          ? `৳${(
                              selectedTuition.monthlyFee ??
                              selectedTuition.salary
                            )?.toLocaleString()}/mo`
                          : "Negotiable")}
                    </p>
                  </div>

                  {selectedTuition.description && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        Tuition Overview
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {selectedTuition.description}
                      </p>
                    </div>
                  )}

                  <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/30 p-4 text-sm">
                    <div className="flex items-start gap-2.5">
                      <UserCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Tutor Name
                        </p>
                        <p className="font-medium text-foreground">
                          {selectedTuition.tutorName ||
                            selectedTuition.preferredTutor ||
                            "Verified Tutor"}
                        </p>
                      </div>
                    </div>
                    {selectedTuition.location && (
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Location
                          </p>
                          <p className="font-medium text-foreground">
                            {selectedTuition.location}
                          </p>
                        </div>
                      </div>
                    )}
                    {selectedTuition.schedule && (
                      <div className="flex items-start gap-2.5">
                        <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Schedule
                          </p>
                          <p className="font-medium text-foreground">
                            {selectedTuition.schedule}
                          </p>
                        </div>
                      </div>
                    )}
                    {typeof selectedTuition.applicantsCount === "number" && (
                      <div className="flex items-start gap-2.5">
                        <Users className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Applications
                          </p>
                          <p className="font-medium text-foreground">
                            {selectedTuition.applicantsCount} applied
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-border/80 pt-4">
                  <Button
                    size="lg"
                    nativeButton={false}
                    className="w-full gap-2 rounded-xl"
                    render={<Link href="/sign-up" />}
                  >
                    Apply for This Tuition
                    <ArrowRight className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={() => setSelectedTuition(null)}
                  >
                    Back to Listings
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
