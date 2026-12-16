"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BookOpen,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react"

import { TuitionCard } from "@/components/tuitions/tuition-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { TuitionItem, TuitionMode } from "@/lib/tuitions"

const DEFAULT_SUBJECTS = ["Math", "Physics", "Programming", "IELTS"]
const DEFAULT_CLASS_LEVELS = [
  "SSC",
  "HSC",
  "O-Level",
  "A-Level",
  "Admission",
  "University",
]
const TUITION_MODES: TuitionMode[] = [
  "Online",
  "Offline",
  "Home Tuition",
  "Group Batch",
]

interface BrowserTuition extends TuitionItem {
  _id?: string
  activeStatus?: "active" | "closed" | boolean
}

interface TuitionsBrowserProps {
  tuitions?: BrowserTuition[]
  initialQuery?: string
}

function isTuitionActive(tuition: BrowserTuition): boolean {
  if (typeof tuition.activeStatus === "string") {
    return tuition.activeStatus.toLowerCase() === "active"
  }
  if (typeof tuition.activeStatus === "boolean") return tuition.activeStatus
  if (typeof tuition.isActive === "boolean") return tuition.isActive
  return tuition.status?.toLowerCase() === "active"
}

export function TuitionsBrowser({
  tuitions = [],
  initialQuery = "",
}: TuitionsBrowserProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedSubject, setSelectedSubject] = useState("All")
  const [selectedClassLevel, setSelectedClassLevel] = useState("All")
  const [selectedMode, setSelectedMode] = useState("All")
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    }
  }, [])

  const syncUrl = useCallback(
    (next: {
      search: string
      subject: string
      classLevel: string
      mode: string
    }) => {
      const params = new URLSearchParams()
      if (next.search.trim()) params.set("search", next.search.trim())
      if (next.subject !== "All") params.set("subject", next.subject)
      if (next.classLevel !== "All") params.set("classLevel", next.classLevel)
      if (next.mode !== "All") params.set("mode", next.mode)
      const qs = params.toString()
      router.replace(qs ? `/tuitions?${qs}` : "/tuitions", { scroll: false })
    },
    [router]
  )

  const allApprovedActive = useMemo(() => {
    const list = Array.isArray(tuitions) ? tuitions : []
    return list
      .map((item, index) => ({
        ...item,
        id: item._id || item.id || `tuition-${index}`,
        title: item.title ?? "",
        subject: item.subject ?? "",
        classLevel: item.classLevel ?? "",
        mode: item.mode ?? ("Home Tuition" as TuitionMode),
      }))
      .filter(
        (item) => item.approvalStatus === "approved" && isTuitionActive(item)
      )
  }, [tuitions])

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedSubject !== "All" ||
    selectedClassLevel !== "All" ||
    selectedMode !== "All"

  const resetFilters = useCallback(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    setSearchQuery("")
    setSelectedSubject("All")
    setSelectedClassLevel("All")
    setSelectedMode("All")
    router.replace("/tuitions", { scroll: false })
  }, [router])

  const subjectOptions = useMemo(() => {
    const unique = new Set<string>(DEFAULT_SUBJECTS)
    for (const item of allApprovedActive) {
      if (item.subject) unique.add(item.subject)
    }
    if (selectedSubject !== "All") unique.add(selectedSubject)
    return Array.from(unique)
  }, [allApprovedActive, selectedSubject])

  const classLevelOptions = useMemo(() => {
    const unique = new Set<string>(DEFAULT_CLASS_LEVELS)
    for (const item of allApprovedActive) {
      if (item.classLevel) unique.add(item.classLevel)
    }
    if (selectedClassLevel !== "All") unique.add(selectedClassLevel)
    return Array.from(unique)
  }, [allApprovedActive, selectedClassLevel])

  const filteredTuitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allApprovedActive.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      const matchesSubject =
        selectedSubject === "All" || item.subject === selectedSubject
      const matchesClass =
        selectedClassLevel === "All" || item.classLevel === selectedClassLevel
      const matchesMode = selectedMode === "All" || item.mode === selectedMode
      return matchesSearch && matchesSubject && matchesClass && matchesMode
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
              onChange={(event) => {
                const value = event.target.value
                setSearchQuery(value)
                if (searchTimeoutRef.current)
                  clearTimeout(searchTimeoutRef.current)
                searchTimeoutRef.current = setTimeout(() => {
                  syncUrl({
                    search: value,
                    subject: selectedSubject,
                    classLevel: selectedClassLevel,
                    mode: selectedMode,
                  })
                }, 300)
              }}
              placeholder="Search by title or subject..."
              aria-label="Search tuitions by title or subject"
              className="h-10 rounded-xl pl-9"
            />
          </div>

          <select
            aria-label="Filter by subject"
            value={selectedSubject}
            onChange={(event) => {
              const value = event.target.value
              setSelectedSubject(value)
              syncUrl({
                search: searchQuery,
                subject: value,
                classLevel: selectedClassLevel,
                mode: selectedMode,
              })
            }}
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
            onChange={(event) => {
              const value = event.target.value
              setSelectedClassLevel(value)
              syncUrl({
                search: searchQuery,
                subject: selectedSubject,
                classLevel: value,
                mode: selectedMode,
              })
            }}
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
            onChange={(event) => {
              const value = event.target.value
              setSelectedMode(value)
              syncUrl({
                search: searchQuery,
                subject: selectedSubject,
                classLevel: selectedClassLevel,
                mode: value,
              })
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:col-span-2"
          >
            <option value="All">All Modes</option>
            {TUITION_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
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

        {filteredTuitions.length === 0 ? (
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
                  ? "Approved and active tuition listings will appear here once published."
                  : "No listings match your current search or filter selection."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear Filters
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.refresh()}
              >
                <RefreshCw className="size-4" />
                Refresh
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredTuitions.map((tuition, index) => (
              <TuitionCard
                key={tuition.id || tuition._id || index}
                tuition={tuition}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
